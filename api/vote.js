import { redis, clientIp, limited } from "./notes.js";

const clean = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "").slice(0, max);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body ?? {});
    const choice = clean(body.choice, 20);
    const text = clean(body.text, 200);
    const voter = clean(body.voter, 64);
    if (!choice || voter.length < 8) return res.status(400).json({ error: "Missing choice." });

    if (await limited("vote", clientIp(req), 20)) {
      return res.status(429).json({ error: "Too many votes. Try again later." });
    }

    await redis(["HSETNX", "votes", voter, JSON.stringify({ choice, text, at: Date.now() })]);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Something went wrong." });
  }
}
