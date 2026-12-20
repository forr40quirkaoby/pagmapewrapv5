import { iconFile, iconSvg } from "./icons.js";

export const RARITIES = {
  common: { label: "Common", color: "#3f7fb6" },
  rare: { label: "Rare", color: "#0c8f9e" },
  epic: { label: "Epic", color: "#7a47d8" },
  legendary: { label: "Legendary", color: "#b9770b" },
};

export const CARDS = [
  { icon: "snowflake", rarity: "common", title: "First Snow", text: "The deck is white, the sea is quiet. Somebody still has to shovel the dock." },
  { icon: "cookie", rarity: "common", title: "Cookie Ration", text: "One cookie restores almost nothing. Eat it anyway. It's the holidays." },
  { icon: "chest", rarity: "rare", title: "Mystery Chest", text: "Could be diamonds. Could be 64 rotten flesh. That's the fun part." },
  { icon: "diamond", rarity: "epic", title: "Diamonds at Y -59", text: "You dug straight down and lived. A true Christmas miracle." },
  { icon: "tree", rarity: "common", title: "Spruce Season", text: "Every spruce forest is a Christmas tree farm if you bring enough lanterns." },
  { icon: "heart", rarity: "common", title: "Half a Heart", text: "Survived on half a heart. Told nobody. Happy holidays, legend." },
  { icon: "ingot", rarity: "rare", title: "Pirate's Bonus", text: "Nine nuggets make an ingot. Nine ingots make a very smug pirate." },
  { icon: "star", rarity: "legendary", title: "The North Star", text: "Lost at sea, no map, no coordinates. Follow this one home." },
  { icon: "emerald", rarity: "rare", title: "Villager Discount", text: "Hero of the Village prices, for one night only. Hmmm." },
  { icon: "golem", rarity: "common", title: "Snow Golem Hours", text: "Two snow blocks, one pumpkin, and a friend who never stops throwing snowballs." },
  { icon: "gift", rarity: "common", title: "Secret Santa", text: "Somebody left this at your base. No sign, no name. Just good vibes." },
  { icon: "map", rarity: "rare", title: "Buried Treasure", text: "X marks the spot. The X was under the snow the whole time." },
  { icon: "bucket", rarity: "common", title: "Milk Bucket", text: "Cures every effect except the holiday food coma." },
  { icon: "lantern", rarity: "rare", title: "Lights on the Mast", text: "Glowstone on the rigging, lanterns on the rail. The ship has never looked better." },
  { icon: "boot", rarity: "rare", title: "Frost Walker II", text: "Walk on water like you own the ocean. This month, you do." },
  { icon: "campfire", rarity: "common", title: "Campfire Night", text: "No mobs, no raids, no grind. Just the crew and a fire that never burns out." },
  { icon: "mitten", rarity: "common", title: "Powder Snow Trap", text: "It looked like normal snow. It was not normal snow. Leather boots next time." },
  { icon: "apple", rarity: "epic", title: "Golden Apple", text: "Saved for an emergency. New Year's Eve counts as an emergency." },
  { icon: "rocket", rarity: "epic", title: "Firework Rocket", text: "Flight duration 3. Aim at the sky at midnight and make a wish." },
  { icon: "snowball", rarity: "common", title: "Fair Trade", text: "One emerald for one snowball. The snowman accepts." },
  { icon: "enderchest", rarity: "common", title: "Ender Chest", text: "Whatever you put in here follows you into next year." },
  { icon: "carrot", rarity: "rare", title: "Gift from the Snowman", text: "He doesn't have much. Coal buttons, a carrot, and this card. It's yours." },
  { icon: "moon", rarity: "common", title: "Silent Night", text: "Render distance low, music disc on, snow falling. Nothing to fight tonight." },
  { icon: "anchor", rarity: "legendary", title: "Enchanted Anchor", text: "Unbreaking III, Loyalty III. Some crews you just keep coming back to." },
  { icon: "cake", rarity: "common", title: "Cake on the Deck", text: "Seven slices, and somehow the whole crew is already here." },
  { icon: "totem", rarity: "rare", title: "Totem of Holidays", text: "Brings you back once. Save it for the morning of 1 January." },
  { icon: "blizzard", rarity: "epic", title: "Blizzard Warning", text: "Zero visibility, full inventory, no bed set. This is how good stories start." },
  { icon: "coin", rarity: "common", title: "Lucky Coin", text: "Heads you sail, tails you sail. The sea doesn't really do options." },
  { icon: "mug", rarity: "rare", title: "Midnight Toast", text: "To the ones who logged in, the ones who logged off, and the ones still AFK." },
  { icon: "bell", rarity: "epic", title: "New Year's Resolution", text: "Finally sort the chests. Nobody believes you. Happy New Year." },
];

const KEY_DECK = "pe-wrapped:eggs";
const read = () => {
  try {
    return JSON.parse(window.localStorage.getItem(KEY_DECK) ?? "null");
  } catch {
    return null;
  }
};
const write = (value) => {
  try {
    window.localStorage.setItem(KEY_DECK, JSON.stringify(value));
  } catch {

  }
};

export function nextCard(seen, total, random = Math.random) {
  const left = [];
  for (let i = 0; i < total; i++) if (!seen.includes(i)) left.push(i);
  const pool = left.length ? left : Array.from({ length: total }, (_, i) => i).filter((i) => i !== seen.at(-1));
  return pool[Math.floor(random() * pool.length)];
}

export function claimCard(seen, total, random = Math.random) {
  const kept = seen.find((i) => Number.isInteger(i) && i >= 0 && i < total);
  return kept ?? nextCard([], total, random);
}

const two = (n) => String(n).padStart(2, "0");

function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function cardImage(card, index, siteTitle) {
  const W = 1080;
  const H = 1350;
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = canvas.getContext("2d");
  const rarity = RARITIES[card.rarity];
  const [icon] = await Promise.all([
    loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconFile(card.icon))}`),
    document.fonts.load('600 84px "Fraunces Variable"'),
    document.fonts.load('500 44px "Manrope Variable"'),
  ]);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#ffffff");
  bg.addColorStop(1, "#eaf1fb");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 400, 20, W / 2, 400, 620);
  glow.addColorStop(0, `${rarity.color}33`);
  glow.addColorStop(1, `${rarity.color}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  let seed = (index + 1) * 9973;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  ctx.fillStyle = "#a9c4ea";
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.18 + rnd() * 0.3;
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * H, 2 + rnd() * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = rarity.color;
  ctx.lineWidth = 5;
  roundRect(ctx, 44, 44, W - 88, H - 88, 56);
  ctx.stroke();
  ctx.strokeStyle = `${rarity.color}40`;
  ctx.lineWidth = 2;
  roundRect(ctx, 64, 64, W - 128, H - 128, 40);
  ctx.stroke();

  const tile = 400;
  const tx = (W - tile) / 2;
  const ty = 210;
  ctx.save();
  ctx.shadowColor = `${rarity.color}66`;
  ctx.shadowBlur = 70;
  ctx.shadowOffsetY = 34;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, tx, ty, tile, tile, 96);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = `${rarity.color}55`;
  ctx.lineWidth = 3;
  roundRect(ctx, tx, ty, tile, tile, 96);
  ctx.stroke();
  ctx.drawImage(icon, tx + 60, ty + 60, tile - 120, tile - 120);

  ctx.textAlign = "center";
  ctx.fillStyle = "#5a6788";
  ctx.font = '600 30px "Manrope Variable", sans-serif';
  ctx.fillText(`CARD ${two(index + 1)} OF ${CARDS.length}`, W / 2, 148);
  ctx.fillStyle = rarity.color;
  ctx.font = '800 32px "Manrope Variable", sans-serif';
  ctx.fillText(rarity.label.toUpperCase().split("").join(" "), W / 2, 716);
  ctx.fillStyle = "#16203f";
  ctx.font = '600 84px "Fraunces Variable", Georgia, serif';
  let y = 830;
  for (const line of wrap(ctx, card.title, W - 220)) {
    ctx.fillText(line, W / 2, y);
    y += 96;
  }
  ctx.fillStyle = "#47557a";
  ctx.font = '500 44px "Manrope Variable", sans-serif';
  y += 4;
  for (const line of wrap(ctx, card.text, W - 260)) {
    ctx.fillText(line, W / 2, y);
    y += 64;
  }
  ctx.fillStyle = "#2f55b8";
  ctx.font = '700 30px "Manrope Variable", sans-serif';
  ctx.fillText(siteTitle, W / 2, H - 116);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export function initEggs({ siteTitle }) {
  const $ = (id) => document.getElementById(id);
  const dialog = $("egg-dialog");
  const cardNode = $("egg-card");
  const status = $("egg-status");
  const progress = $("egg-progress");
  const collection = $("egg-collection");
  let seen = (read() ?? []).filter((i) => Number.isInteger(i) && i >= 0 && i < CARDS.length).slice(0, 1);
  let current = -1;

  const showProgress = () => {
    const found = new Set(seen).size;

    const have = new Set(seen);
    collection.replaceChildren(
      ...CARDS.map((card, i) => {
        const li = document.createElement("li");
        li.className = have.has(i) ? "slot slot-sm found" : "slot slot-sm";
        if (have.has(i)) {
          li.style.setProperty("--rarity", RARITIES[card.rarity].color);
          li.innerHTML = iconSvg(card.icon, 24);
        } else li.textContent = two(i + 1);
        return li;
      }),
    );
    progress.textContent =
      found === 0 ? `${CARDS.length} cards are hidden in the snow. One card per pirate.`
      : `Your card is number ${two(seen[0] + 1)} of ${CARDS.length}. One card per pirate.`;
    $("egg-open-label").textContent = found === 0 ? "Open your surprise" : "See your card";
  };

  const draw = () => {
    current = claimCard(seen, CARDS.length);
    seen = [current];
    write(seen);
    const card = CARDS[current];
    const rarity = RARITIES[card.rarity];
    cardNode.dataset.rarity = card.rarity;
    cardNode.style.setProperty("--rarity", rarity.color);
    $("egg-number").textContent = `Card ${two(current + 1)} of ${CARDS.length}`;
    $("egg-icon").innerHTML = iconSvg(card.icon, 104);
    $("egg-rarity").textContent = rarity.label;
    $("egg-title").textContent = card.title;
    $("egg-text").textContent = card.text;
    status.textContent = "";

    cardNode.classList.remove("reveal");
    void cardNode.offsetWidth;
    cardNode.classList.add("reveal");
    showProgress();
  };

  $("egg-open").addEventListener("click", () => {
    draw();
    dialog.showModal();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]") || event.target === dialog) dialog.close();
  });

  const shareText = (card) =>
    `I opened "${card.title}" (${RARITIES[card.rarity].label}): ${card.text}\n\nCard ${current + 1} of ${CARDS.length} from ${siteTitle}`;

  $("egg-share").addEventListener("click", async () => {
    const card = CARDS[current];
    const text = shareText(card);
    const url = window.location.origin;
    try {
      const blob = await cardImage(card, current, siteTitle);
      const file = blob && new File([blob], `piratesera-card-${two(current + 1)}.png`, { type: "image/png" });
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: card.title, text, url });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: card.title, text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      status.textContent = "Copied. Paste it anywhere to share.";
    } catch (e) {
      if (e?.name !== "AbortError") status.textContent = "Couldn't share from this browser. Save the picture instead.";
    }
  });

  $("egg-save").addEventListener("click", async () => {
    const blob = await cardImage(CARDS[current], current, siteTitle).catch(() => null);
    if (!blob) {
      status.textContent = "Couldn't make the picture in this browser.";
      return;
    }
    const link = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(blob),
      download: `piratesera-card-${two(current + 1)}.png`,
    });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    status.textContent = "Picture saved.";
  });

  showProgress();
}
