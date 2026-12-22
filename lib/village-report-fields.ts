export const reportCategories = {
  lighting: "Ndriçim i dëmtuar",
  waste: "Mbeturina",
  road: "Problem në rrugë",
  maintenance: "Mirëmbajtje",
  other: "Tjetër"
} as const;

export const reportStatuses = {
  new: "Pranuar",
  reviewing: "Në shqyrtim",
  working: "Në punë",
  resolved: "Zgjidhur",
  closed: "Mbyllur"
} as const;

export type ReportCategory = keyof typeof reportCategories;
export type ReportStatus = keyof typeof reportStatuses;

export const MAX_REPORT_PHOTO_BYTES = 2 * 1024 * 1024;
export const isReportStatus = (value: string): value is ReportStatus => Object.hasOwn(reportStatuses, value);
export const isReportId = (value: string) => /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value);

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function readReportFields(form: FormData) {
  const category = field(form, "category");
  const title = field(form, "title");
  const location = field(form, "location");
  const description = field(form, "description");
  const email = field(form, "email");
  const nonce = field(form, "nonce").toLowerCase();
  if (!Object.hasOwn(reportCategories, category) || title.length < 5 || title.length > 100 ||
    location.length < 3 || location.length > 160 || description.length < 15 || description.length > 1500 ||
    (email && (email.length > 160 || !/^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(email))) ||
    !isReportId(nonce) || field(form, "consent") !== "on" || field(form, "website")) return null;
  return { category: category as ReportCategory, title, location, description, email: email || null, nonce };
}

export function photoMediaType(bytes: Uint8Array) {
  const startsWith = (signature: number[], offset = 0) => signature.every((value, i) => bytes[offset + i] === value);
  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}

export const reportDate = new Intl.DateTimeFormat("sq-AL", { dateStyle: "medium", timeZone: "Europe/Zurich" });
