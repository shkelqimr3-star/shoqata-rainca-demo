// Deduplicate existing bootstrap work on warm instances. Recheck periodically
// so a restored database can be initialized without restarting the deployment.
export function warmDatabaseInitialization(initialize: () => Promise<boolean>) {
  let pending: Promise<boolean> | undefined;
  let checkedAt = 0;
  return function ensureInitialized() {
    if (pending && Date.now() - checkedAt < 5 * 60_000) return pending;
    checkedAt = Date.now();
    pending = initialize().catch(error => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}
