// Bump this when the booking terms or refund schedule change.
export const TERMS_VERSION = "2026-12-15";
export const CONSENTS = ["terms", "care", "refund"];

export function allAccepted(acceptances) {
  return CONSENTS.every((key) => acceptances?.[key] === true);
}
