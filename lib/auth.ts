import { createAdminSession, hasAdminSession, matchesAdminPassword, revokeAdminSession } from "@/lib/admin-session";
import { legacyAdminPassword } from "@/lib/runtime-config";

export function checkPassword(password: string) {
  return matchesAdminPassword(password, legacyAdminPassword);
}

export const setAdminSession = () => createAdminSession("legacy", legacyAdminPassword);
export const clearAdminSession = () => revokeAdminSession("legacy");
export const isAdmin = () => hasAdminSession("legacy", legacyAdminPassword);
