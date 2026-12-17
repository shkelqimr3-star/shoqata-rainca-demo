import { notFound, redirect } from "next/navigation";

const redirects: Record<string,string> = {
  "raportet-financiare": "/transparenca",
  "behu-anetar": "/#anetaresia",
  "donacione": "/donacionet",
  "statuti": "/dokumentet",
  "kontakt": "/rreth-shoqates"
};

export default async function LegacyPublicRoute({ params }: { params: Promise<{slug:string}> }) {
  const {slug} = await params;
  if (slug === "kryesia") notFound();
  const destination = redirects[slug];
  if (destination) redirect(destination);
  notFound();
}
