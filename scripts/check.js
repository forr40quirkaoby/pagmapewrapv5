import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CARDS, RARITIES, claimCard, nextCard } from "../src/eggs.js";
import { readdirSync } from "node:fs";
import { ICON_NAMES, iconSvg } from "../src/icons.js";
import { leadSpans } from "../src/main.js";
import { RULES, UNLOCK_MS, notesCacheControl } from "../lib/rules.js";

const data = JSON.parse(readFileSync(new URL("../public/data.json", import.meta.url), "utf8"));

assert.equal(data.players.length, 82, "82 pirates");
assert.equal(new Set(data.players.map((p) => p.seed)).size, 82, "no pirate twice");
assert.deepEqual(
  data.awards.map((a) => a.award),
  ["Best Builder", "Best PvPer", "Highest Playtime", "Best Overall", "Best Sidekick"],
);

const { three, two } = leadSpans(82);
assert.equal((82 - 1 + three) % 3, 0, "three columns: no short row");
assert.equal((82 - 1 + two) % 2, 0, "two columns: no short row");
assert.deepEqual(leadSpans(81), { three: 1, two: 2 });
assert.deepEqual(leadSpans(83), { three: 2, two: 2 });

assert.equal(CARDS.length, 30, "30 cards");
for (const key of ["icon", "title", "text"]) {
  assert.equal(new Set(CARDS.map((c) => c[key].trim().toLowerCase())).size, 30, `no card ${key} twice`);
}
for (const card of CARDS) {
  assert.ok(ICON_NAMES.includes(card.icon), `picture for ${card.title}`);
  assert.ok(RARITIES[card.rarity], `rarity for ${card.title}`);
  assert.ok(card.text.length > 0 && card.text.length <= 120, `text length for ${card.title}`);
}
for (const name of ICON_NAMES) iconSvg(name);
assert.equal(new Set(ICON_NAMES.map((n) => iconSvg(n))).size, ICON_NAMES.length, "no drawing twice");

const banned = /[\u2013\u2014\u2015]|\p{Extended_Pictographic}/u;
for (const dir of ["../src/", "../content/"]) {
  for (const file of readdirSync(new URL(dir, import.meta.url))) {
    const text = readFileSync(new URL(dir + file, import.meta.url), "utf8");
    const hit = text.match(banned);
    assert.equal(hit, null, `${dir}${file} contains "${hit?.[0]}"`);
  }
}

const seen = [];
for (let i = 0; i < 30; i++) seen.push(nextCard(seen, 30));
assert.equal(new Set(seen).size, 30, "30 opens give 30 different cards");
assert.notEqual(nextCard(seen, 30), seen.at(-1), "the next round never repeats the last card");

const first = claimCard([], 30);
assert.ok(first >= 0 && first < 30, "the first claim picks a real card");
for (let i = 0; i < 50; i++) assert.equal(claimCard([first], 30), first, "a second claim gives the same card");

assert.deepEqual(data.rules, RULES, "the site and the API share one set of rules");
assert.equal(UNLOCK_MS, Date.parse("2027-01-01T00:00:00+05:30"), "unlock is midnight 1 Jan 2027 IST");
assert.equal(UNLOCK_MS, Date.UTC(2026, 11, 31, 18, 30), "unlock is 18:30 UTC on 31 Dec 2026");
assert.equal(notesCacheControl(UNLOCK_MS - 3_600_000), "public, s-maxage=15", "locked, far away: short cache");
assert.equal(notesCacheControl(UNLOCK_MS - 5_000), "public, s-maxage=5", "locked, near unlock: cache ends at unlock");
assert.equal(notesCacheControl(UNLOCK_MS - 400), "public, s-maxage=0", "locked, under a second left: no cache");
assert.ok(!/stale-while-revalidate/.test(notesCacheControl(UNLOCK_MS - 1)), "a locked answer is never served stale");
assert.match(notesCacheControl(UNLOCK_MS), /s-maxage=15/, "unlocked: normal cache");

console.log("All checks passed: 82 pirates, 5 awards, 30 cards.");
