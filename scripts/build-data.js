import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { RULES } from "../lib/rules.js";
import { Avatar, Style } from "@dicebear/core";
import planets from "@dicebear/styles/planets.json" with { type: "json" };
import critters from "@dicebear/styles/critters.json" with { type: "json" };
import bears from "@dicebear/styles/bears.json" with { type: "json" };

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const HOST = "Arkuior";
const MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

const rules = RULES;

function section(md, title) {
  const lines = md.split("\n");
  const start = lines.findIndex((l) => l.trim() === `## ${title}`);
  if (start < 0) throw new Error(`Missing section: ${title}`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith("## "));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n");
}
function table(text) {
  return text
    .split("\n")
    .filter((l) => l.trim().startsWith("|"))
    .map((l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim()))
    .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)))
    .slice(1);
}
function bullets(text) {
  const out = {};
  for (const l of text.split("\n")) {
    const m = l.match(/^- (.+?): (.+)$/);
    if (m) out[m[1]] = m[2].replace(/^"(.*)"$/, "$1");
  }
  return out;
}
function istIso(s) {
  const m = s.match(/^(\d{1,2}) (\w{3}), (\d{1,2}):(\d{2}) (AM|PM)$/);
  if (!m) throw new Error(`Bad IST time: ${s}`);
  let h = Number(m[3]) % 12;
  if (m[5] === "PM") h += 12;
  const p = (n) => String(n).padStart(2, "0");
  return `2026-${p(MONTHS[m[2]])}-${p(m[1])}T${p(h)}:${m[4]}:00+05:30`;
}
function fnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

const rosterMd = read("content/roster.md");
const timelineMd = read("content/timeline.md");

const awards = table(section(rosterMd, "Season 1 Awards")).map(([award, winners]) => ({
  award,
  winners: winners.split("&").map((w) => w.trim()),
}));
const pinned = new Set([HOST, ...awards.flatMap((a) => a.winners)]);
const stayed = new Set(
  section(timelineMd, "Stayed to the end")
    .split("\n")
    .filter((l) => l.includes(",") && !l.includes("."))
    .join(",")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
);

const styles = { planets: new Style(planets), critters: new Style(critters), bears: new Style(bears) };
const outDir = join(root, "public/avatars");
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const seen = new Map();
const slugs = new Set();
const players = table(section(rosterMd, "Roster")).map(([n, name, joined, line]) => {
  const seed = name.replace(/\s*\(.*\)\s*$/, "");
  const bucket = fnv(seed) % 4;
  const style = pinned.has(seed) ? "planets" : bucket < 2 ? "planets" : bucket === 2 ? "critters" : "bears";
  let slug = seed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  while (slugs.has(slug)) slug += "-x";
  slugs.add(slug);
  const svg = new Avatar(styles[style], { seed, size: 96 }).toString();
  const digest = createHash("sha1").update(svg).digest("hex");
  if (seen.has(digest)) console.warn(`Identical avatar: ${seed} and ${seen.get(digest)}`);
  seen.set(digest, seed);
  writeFileSync(join(outDir, `${slug}.svg`), svg);
  return { n: Number(n), name, seed, slug, joined, joinedIso: istIso(joined), line, stayed: stayed.has(seed), style };
});

for (const w of pinned) if (!players.some((p) => p.seed === w)) throw new Error(`Unknown player: ${w}`);
for (const s of stayed) if (!players.some((p) => p.seed === s)) throw new Error(`Unknown stayed player: ${s}`);

const factsText = section(timelineMd, "Season facts");
const seasons = table(factsText).map(([label, start, end, length]) => ({ label, start, end, length }));
const combined = (factsText.match(/^Combined: (.+)$/m) ?? [])[1] ?? "";
const farewell = section(timelineMd, "Season 2 farewell")
  .split("\n")
  .filter((l) => l.startsWith(">"))
  .map((l) => l.replace(/^>\s?/, ""))
  .join("\n")
  .split(/\n\s*\n/)
  .map((p) => p.trim())
  .filter(Boolean);
const pollText = section(timelineMd, "Season 3 poll");
const poll = {
  question: (pollText.match(/^Question: (.+)$/m) ?? [])[1],
  options: (pollText.match(/^Options: (.+)$/m) ?? [])[1].split(",").map((s) => s.trim()),
  freeText: (pollText.match(/^Optional free text: "(.+)"$/m) ?? [])[1],
};

const data = {
  rules,
  awards,
  players,
  seasons,
  combined,
  farewell,
  poll,
  landing: bullets(section(timelineMd, "Landing screen copy")),
  notes: bullets(section(timelineMd, "Notes in a bottle copy")),
};
writeFileSync(join(root, "public/data.json"), JSON.stringify(data, null, 2) + "\n");

const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
cpSync(join(root, "public"), dist, { recursive: true });
cpSync(join(root, "src"), dist, { recursive: true });

const count = (s) => players.filter((p) => p.style === s).length;
console.log(`${players.length} players, ${awards.length} awards, ${stayed.size} stayed, ${seen.size} unique avatars`);
console.log(`planets ${count("planets")}, critters ${count("critters")}, bears ${count("bears")}`);
console.log("Site assembled in dist/");
