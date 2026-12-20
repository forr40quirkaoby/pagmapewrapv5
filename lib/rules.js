export const RULES = { unlockAt: "2027-01-01T00:00:00+05:30", nameMax: 24, noteMax: 200 };
export const UNLOCK_MS = Date.parse(RULES.unlockAt);

export function notesCacheControl(nowMs, unlockMs = UNLOCK_MS) {
  if (nowMs >= unlockMs) return "public, s-maxage=15, stale-while-revalidate=60";
  const secondsLeft = Math.max(0, Math.floor((unlockMs - nowMs) / 1000));
  return `public, s-maxage=${Math.min(15, secondsLeft)}`;
}
