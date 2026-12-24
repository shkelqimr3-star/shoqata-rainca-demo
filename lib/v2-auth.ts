import { createAdminSession, hasAdminSession, matchesAdminPassword, revokeAdminSession } from "@/lib/admin-session";
import { databaseUrl, v2AdminPassword } from "@/lib/runtime-config";

export function v2AdminConfigured() {
  return Boolean(databaseUrl && v2AdminPassword?.trim());
}

export function checkV2Password(password: string) {
  return matchesAdminPassword(password, v2AdminPassword);
}

export const setV2AdminSession = () => createAdminSession("v2", v2AdminPassword);
export const clearV2AdminSession = () => revokeAdminSession("v2");
export const isV2Admin = () => hasAdminSession("v2", v2AdminPassword);
