import { warmDatabaseInitialization } from "@/lib/database-init";
import { databaseUrl } from "@/lib/runtime-config";
import { prisma } from "@/lib/prisma";
import { documentedProjects } from "@/data/documented-projects";

export type V2Event = {
  id: string;
  title: string;
  description: string;
  details: string | null;
  location: string;
  startsAt: Date;
  imageUrl: string | null;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type V2Project = {
  id: string;
  title: string;
  summary: string;
  category: string;
  status: string;
  year: number;
  budget: string | null;
  imageUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  locationLabel: string | null;
  locationScope: "POINT" | "VILLAGE" | null;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export const ensureV2ContentTables = warmDatabaseInitialization(async () => {
  if (!databaseUrl) return false;

  await prisma.$executeRawUnsafe(`
    create table if not exists v2_meta (
      key text primary key,
      value text not null,
      updated_at timestamptz not null default now()
    )
  `);

  await prisma.$executeRawUnsafe(`
    create table if not exists v2_projects (
      id text primary key,
      title text not null,
      summary text not null,
      category text not null,
      status text not null,
      year integer not null,
      budget numeric(12,2),
      image_url text,
      published boolean not null default true,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);
  await prisma.$executeRawUnsafe(`alter table v2_projects add column if not exists latitude double precision`);
  await prisma.$executeRawUnsafe(`alter table v2_projects add column if not exists longitude double precision`);
  await prisma.$executeRawUnsafe(`alter table v2_projects add column if not exists location_label text`);
  await prisma.$executeRawUnsafe(`alter table v2_projects add column if not exists location_scope text`);

  const documentedLocations: Array<[string, number | null, number | null, string, string]> = [
    ["project-cardio-2025",42.378194,21.699194,"Fitnesi dhe Çerdhja","POINT"],
    ["project-sauna-2025",42.378194,21.699194,"Fitnesi dhe Çerdhja","POINT"],
    ["project-kindergarten-2026",42.378194,21.699194,"Fitnesi dhe Çerdhja","POINT"],
    ["project-tournament-2026",42.378972,21.699667,"Fusha e futbollit","POINT"],
    ["archive-2023-ramadan-rainca",42.379694,21.695139,"Xhamia e Raincës","POINT"],
    ["archive-2015-chapel",42.379694,21.695139,"Xhamia e Raincës","POINT"],
    ["archive-2015-carpets",42.379694,21.695139,"Xhamia e Raincës","POINT"],
    ["archive-2014-school-books",42.378778,21.700000,"Shkolla fillore Zenel Hajdini","POINT"],
    ["archive-2014-school-safety",42.378778,21.700000,"Shkolla fillore Zenel Hajdini","POINT"],
    ["project-lighting-2025",null,null,"E gjithë Rainca","VILLAGE"],
    ["project-maintenance-2026",null,null,"E gjithë Rainca","VILLAGE"],
    ["archive-2014-maintenance",null,null,"E gjithë Rainca","VILLAGE"],
    ["archive-2014-bins",null,null,"E gjithë Rainca","VILLAGE"],
    ["archive-2014-bins-care",null,null,"E gjithë Rainca","VILLAGE"]
  ];
  await prisma.$executeRawUnsafe(`
    create table if not exists v2_events (
      id text primary key,
      title text not null,
      description text not null,
      details text,
      location text not null,
      starts_at timestamptz not null,
      image_url text,
      published boolean not null default true,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);

  const seeded = await prisma.$queryRaw<Array<{ key: string }>>`
    insert into v2_meta(key, value)
    values ('core_seed_v1', '1')
    on conflict (key) do nothing
    returning key
  `;

  if (seeded.length > 0) {
    await prisma.$executeRawUnsafe(
      `insert into v2_events
        (id, title, description, details, location, starts_at, published)
       values
        ($1,$2,$3,$4,$5,$6,true)`,
      "event-2026-11-07",
      "Shoqata Rainca feston Ditën e Flamurit",
      "Mbrëmje festive me Agimi Band, darkë dhe dessert. Rezervimi bëhet përmes kontakteve të publikuara nga Shoqata.",
      "Të rriturit 20 CHF · 10–16 vjeç 10 CHF · nën 10 vjeç falas · rezervimi deri më 02.11.2026.",
      "Sternensaal Wangs, Dorfstrasse 10, 7323 Wangs",
      new Date("2026-11-07T17:00:00.000Z")
    );

    await prisma.$executeRawUnsafe(
      `insert into v2_projects
        (id, title, summary, category, status, year, published)
       values
        ($1,$2,$3,$4,$5,$6,true),
        ($7,$8,$9,$10,$11,$12,true),
        ($13,$14,$15,$16,$17,$18,true)`,
      "project-maintenance-2026",
      "Mirëmbajtja e fshatit",
      "Pastrim, kositje dhe mirëmbajtje e hapësirave publike të Raincës, të organizuara dhe të mbështetura nga Shoqata.",
      "Komunitet",
      "Në vazhdim",
      2026,
      "project-kindergarten-2026",
      "Mbështetje për çerdhen",
      "Mbështetje për çerdhen me pajisje klime për kushte më të mira gjatë temperaturave të larta.",
      "Arsim",
      "Përfunduar",
      2026,
      "project-tournament-2026",
      "Turneu i Diasporës “Berat Mahmuti” 2026",
      "Aktivitet sportiv i organizuar nga KF Rainca dhe Forumi Rinor Raincë, i zhvilluar më 24–26 korrik 2026.",
      "Rini & Sport",
      "Përfunduar",
      2026
    );
  }

  // Import documented public projects once. Existing administrator records are respected.
  await prisma.$transaction(async (tx) => {
    const imported = await tx.$queryRaw<Array<{key:string}>>`
      insert into v2_meta(key, value) values ('documented_projects_2026_12_09', '1')
      on conflict (key) do nothing returning key
    `;
    if (!imported.length) return;
    for (const project of documentedProjects) {
      await tx.$executeRaw`
        insert into v2_projects (id,title,summary,category,status,year,image_url,published)
        values (${project.id},${project.title},${project.summary},${project.category},${project.status},${project.year},${project.photos[0]?.src ?? null},true)
        on conflict (id) do nothing
      `;
      if (project.id === "project-kindergarten-2026") {
        await tx.$executeRaw`update v2_projects set image_url=${project.photos[0]?.src ?? null}
          where id=${project.id} and (image_url is null or image_url='')`;
      }
    }
  });

  // Import historical posts once; keep all administrator edits and published flags intact.
  await prisma.$transaction(async (tx) => {
    const imported = await tx.$queryRaw<Array<{key:string}>>`
      insert into v2_meta(key, value) values ('historical_activities_2022_2023_v1', '1')
      on conflict (key) do nothing returning key
    `;
    if (!imported.length) return;
    for (const project of documentedProjects.filter(item => item.id.startsWith("archive-2022-") || item.id.startsWith("archive-2023-"))) {
      await tx.$executeRaw`
        insert into v2_projects (id,title,summary,category,status,year,image_url,published)
        values (${project.id},${project.title},${project.summary},${project.category},${project.status},${project.year},${project.photos[0]?.src ?? null},true)
        on conflict (id) do nothing
      `;
    }
  });

  // Historical records imported once, transactionally; existing admin edits and deletions remain intact.
  await prisma.$transaction(async (tx) => {
    const imported = await tx.$queryRaw<Array<{key:string}>>`
      insert into v2_meta(key, value) values ('historical_activities_2014_2020_v1', '1')
      on conflict (key) do nothing returning key
    `;
    if (!imported.length) return;
    for (const project of documentedProjects.filter(item => /^archive-(2014|2015|2016|2019|2020)-/.test(item.id))) {
      await tx.$executeRaw`
        insert into v2_projects (id,title,summary,category,status,year,image_url,published)
        values (${project.id},${project.title},${project.summary},${project.category},${project.status},${project.year},${project.photos[0]?.src ?? null},true)
        on conflict (id) do nothing
      `;
    }
  });

  // Fill missing locations once, preserving subsequent administrator changes.
  await prisma.$transaction(async (tx) => {
    const imported = await tx.$queryRaw<Array<{ key: string }>>`
      insert into v2_meta(key, value) values ('documented_project_locations_v1', '1')
      on conflict (key) do nothing returning key
    `;
    if (!imported.length) return;
    for (const [id, latitude, longitude, label, scope] of documentedLocations) {
      await tx.$executeRaw`update v2_projects
        set latitude=${latitude}, longitude=${longitude}, location_label=coalesce(location_label,${label}), location_scope=${scope}
        where id=${id} and location_scope is null and latitude is null and longitude is null`;
    }
  });

  return true;
});

export async function getV2Events(includeUnpublished = false) {
  const ready = await ensureV2ContentTables();
  if (!ready) return [] as V2Event[];

  const rows = await prisma.$queryRaw<Array<{
    id: string;
    title: string;
    description: string;
    details: string | null;
    location: string;
    startsAt: Date;
    imageUrl: string | null;
    published: boolean;
    createdAt: Date;
    updatedAt: Date;
  }>>`
    select
      id,
      title,
      description,
      details,
      location,
      starts_at as "startsAt",
      image_url as "imageUrl",
      published,
      created_at as "createdAt",
      updated_at as "updatedAt"
    from v2_events
    where (${includeUnpublished} = true or published = true)
    order by starts_at asc
  `;

  return rows;
}

export async function getV2Projects(includeUnpublished = false) {
  const ready = await ensureV2ContentTables();
  if (!ready) return [] as V2Project[];

  const rows = await prisma.$queryRaw<Array<{
    id: string;
    title: string;
    summary: string;
    category: string;
    status: string;
    year: number;
    budget: string | null;
    imageUrl: string | null;
    latitude: number | null;
    longitude: number | null;
    locationLabel: string | null;
    locationScope: "POINT" | "VILLAGE" | null;
    published: boolean;
    createdAt: Date;
    updatedAt: Date;
  }>>`
    select
      id,
      title,
      summary,
      category,
      status,
      year,
      budget::text as budget,
      image_url as "imageUrl",
      latitude,
      longitude,
      location_label as "locationLabel",
      location_scope as "locationScope",
      published,
      created_at as "createdAt",
      updated_at as "updatedAt"
    from v2_projects
    where (${includeUnpublished} = true or published = true)
    order by year desc, created_at desc
  `;

  return rows;
}

export function formatEventDate(date: Date) {
  return new Intl.DateTimeFormat("sq-AL", {
    timeZone: "Europe/Zurich",
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(date);
}

export function formatEventTime(date: Date) {
  return new Intl.DateTimeFormat("sq-AL", {
    timeZone: "Europe/Zurich",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(date);
}
