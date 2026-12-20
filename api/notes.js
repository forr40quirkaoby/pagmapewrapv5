import { RULES, UNLOCK_MS, notesCacheControl } from "../lib/rules.js";

const RATE_LIMIT = 10;

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export async function redis(...commands) {
  if (!URL_ || !TOKEN) throw new Error("Redis is not configured");
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const out = await res.json();
  const failed = out.find((r) => r.error);
  if (failed) throw new Error(failed.error);
  return out.map((r) => r.result);
}

export function hashValues(flat) {
  const out = [];
  for (let i = 1; i < (flat?.length ?? 0); i += 2) {
    try {
      out.push(JSON.parse(flat[i]));
    } catch {

    }
  }
  return out;
}

export const clientIp = (req) =>
  String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();

export async function limited(key, ip, limit) {
  const k = `rl:${key}:${ip}`;
  const [n] = await redis(["INCR", k], ["EXPIRE", k, 3600, "NX"]);
  return n > limit;
}

const clean = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "").slice(0, max);

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const [flat] = await redis(["HGETALL", "notes"]);
      const approved = hashValues(flat).filter((n) => n.status === "approved");
      const nowMs = Date.now();
      const unlocked = nowMs >= UNLOCK_MS;
      const counts = {};
      const notes = {};
      for (const n of approved.sort((a, b) => a.at - b.at)) {
        counts[n.to] = (counts[n.to] ?? 0) + 1;
        if (unlocked) (notes[n.to] ??= []).push({ from: n.from, text: n.text });
      }
      res.setHeader("Cache-Control", notesCacheControl(nowMs));
      return res.status(200).json({ unlocked, counts, notes: unlocked ? notes : null });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body ?? {});

      if (body.trap) return res.status(200).json({ ok: true });

      const to = clean(body.to, 60);
      const from = clean(body.from, RULES.nameMax);
      const text = clean(body.text, RULES.noteMax);
      if (!to || !from || !text) return res.status(400).json({ error: "Missing name or note." });

      if (await limited("note", clientIp(req), RATE_LIMIT)) {
        return res.status(429).json({ error: "Too many bottles for now. Try again later." });
      }
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      const note = { id, to, from, text, status: "pending", at: Date.now() };
      await redis(["HSET", "notes", id, JSON.stringify(note)]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Something went wrong." });
  }
}
