let offset = 0;

export const now = () => Date.now() + offset;

export async function syncClock() {
  try {
    const sent = Date.now();
    const res = await fetch("/api/time", { cache: "no-store", signal: AbortSignal.timeout(1500) });
    const received = Date.now();
    if (!res.ok) return;
    const { now: server } = await res.json();
    if (Number.isFinite(server)) offset = server - (sent + received) / 2;
  } catch {
    offset = 0;
  }
}
