import { createHash, timingSafeEqual } from "node:crypto";
import { redis, hashValues } from "../notes.js";

const digest = (s) => createHash("sha256").update(String(s)).digest();

function authorised(req) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return false;
  const given = String(req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
  return timingSafeEqual(digest(given), digest(expected));
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!authorised(req)) return res.status(401).json({ error: "Wrong password." });

  try {
    if (req.method === "GET") {
      const [notesFlat, votesFlat] = await redis(["HGETALL", "notes"], ["HGETALL", "votes"]);
      const notes = hashValues(notesFlat).sort(
        (a, b) => (a.status === b.status ? b.at - a.at : a.status === "pending" ? -1 : 1),
      );
      const tally = {};
      const texts = [];
      for (const v of hashValues(votesFlat)) {
        tally[v.choice] = (tally[v.choice] ?? 0) + 1;
        if (v.text) texts.push({ choice: v.choice, text: v.text });
      }
      return res.status(200).json({ notes, votes: { tally, texts } });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body ?? {});
      const id = String(body.id ?? "");
      if (!id) return res.status(400).json({ error: "Missing id." });

      if (body.action === "delete") {
        await redis(["HDEL", "notes", id]);
        return res.status(200).json({ ok: true });
      }
      if (body.action === "approve") {
        const [raw] = await redis(["HGET", "notes", id]);
        if (!raw) return res.status(404).json({ error: "No such note." });
        const note = { ...JSON.parse(raw), status: "approved" };
        await redis(["HSET", "notes", id, JSON.stringify(note)]);
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: "Unknown action." });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Something went wrong." });
  }
}
