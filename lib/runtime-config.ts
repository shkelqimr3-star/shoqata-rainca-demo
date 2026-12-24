const onVercel = Boolean(process.env.VERCEL || process.env.VERCEL_REGION);
export const isPreview = process.env.VERCEL_ENV === "preview" || (onVercel && process.env.VERCEL_ENV !== "production");

// Preview must never inherit production credentials, even when Vercel scopes
// the existing values to both environments.
export const databaseUrl = isPreview ? process.env.RAINCA_PREVIEW_DATABASE_URL : process.env.DATABASE_URL;
export const v2AdminPassword = isPreview ? process.env.RAINCA_PREVIEW_ADMIN_PASSWORD : process.env.ADMIN_V2_PASSWORD;
export const legacyAdminPassword = isPreview ? process.env.RAINCA_PREVIEW_ADMIN_PASSWORD : process.env.ADMIN_PASSWORD;
export const blobWriteToken = isPreview ? undefined : process.env.BLOB_READ_WRITE_TOKEN;
