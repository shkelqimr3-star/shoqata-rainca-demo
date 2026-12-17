import { documentedProjects } from "@/data/documented-projects";
import type { V2Project } from "@/lib/v2-content";
export type ProjectPhoto = {src:string;alt:string;position?:string};
export type ArchiveProject = {
 id:string; title:string; summary:string; category:string; status:string; year:number;
 imageUrl:string|null; budget:string|null; dateLabel?:string; funding?:string; source?:string;
 finance?:boolean; photos:ProjectPhoto[]; latitude:number|null; longitude:number|null; locationLabel:string|null; locationScope:"POINT"|"VILLAGE"|null;
};
export function publicArchiveProjects(projects: V2Project[]): ArchiveProject[] {
  return projects.map(project => {
    const info = documentedProjects.find(item => item.id === project.id);
    const photos: ProjectPhoto[] = [];
    const isLegacyScreenshot =
      (project.id === "project-sauna-2025" && project.imageUrl === "/projektet/sauna.jpeg") ||
      (project.id === "project-lighting-2025" && project.imageUrl === "/projektet/ndricimi.jpeg");
    if (project.imageUrl && !isLegacyScreenshot) photos.push({src:project.imageUrl,alt:project.title,position:info?.photos.find(p => p.src === project.imageUrl)?.position});
    for (const photo of info?.photos || []) if (!photos.some(p => p.src === photo.src)) photos.push(photo);
    return {id:project.id,title:project.title,summary:project.summary,category:project.category,status:project.status,year:project.year,
      imageUrl:photos[0]?.src ?? null,budget:project.budget,photos,dateLabel:info?.dateLabel,funding:info?.funding,source:info?.source,finance:info?.finance,
      latitude:project.latitude,longitude:project.longitude,locationLabel:project.locationLabel,locationScope:project.locationScope};
  }).sort((a,b) => b.year-a.year || Number(b.photos.length>0)-Number(a.photos.length>0) || a.title.localeCompare(b.title,"sq"));
}
