/** Shared PhD scholar demo account. It sees a bio and Today's top news only, and gets no emails. */
export const DEMO_EMAIL = "phd-demo@newsforme.fyi";
// Intentionally public: anyone may sign in to this read-only demo account.
export const DEMO_PASSWORD = "NewsForMe-PhD-demo-2026";

export const isDemoEmail = (email: string | null | undefined) =>
  (email ?? "").trim().toLowerCase() === DEMO_EMAIL;
