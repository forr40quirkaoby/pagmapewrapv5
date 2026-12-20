import { validName } from "./gate.js";

export async function fetchNotes() {
  try {
    const res = await fetch("/api/notes");
    if (!res.ok) throw new Error(String(res.status));
    return await res.json();
  } catch {
    return { unlocked: false, counts: {}, notes: null };
  }
}

export function initNoteDialog({ copy, rules }) {
  const dialog = document.getElementById("note-dialog");
  const form = document.getElementById("note-form");
  const from = document.getElementById("note-from");
  const text = document.getElementById("note-text");
  const trap = document.getElementById("note-trap");
  const count = document.getElementById("note-count");
  const error = document.getElementById("note-error");
  const send = document.getElementById("note-send");
  const saved = document.getElementById("note-saved");
  const done = document.getElementById("note-done");
  let target = null;

  document.getElementById("note-line").textContent = copy.notesLine;
  document.getElementById("note-from-label").textContent = copy.senderLabel;
  document.getElementById("note-text-label").textContent = copy.noteLabel;
  send.textContent = copy.send;

  const fail = (message) => {
    error.textContent = message;
    error.hidden = false;
  };

  text.addEventListener("input", () => (count.textContent = String(text.value.length)));

  dialog.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]") || event.target === dialog) dialog.close();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    const sender = validName(from.value, rules.nameMax);
    const note = text.value.trim();
    if (!sender) return fail(copy.nameRule);
    if (note.length < 1 || note.length > rules.noteMax) return fail(`Write a note of 1 to ${rules.noteMax} characters.`);

    send.disabled = true;
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: target.seed, from: sender, text: note, trap: trap.value }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "The bottle didn't make it. Try again.");
      form.hidden = true;
      saved.textContent = copy.sent;
      saved.hidden = false;
      done.hidden = false;
      done.focus();
    } catch (e) {
      fail(e.message);
    } finally {
      send.disabled = false;
    }
  });

  return function open(player, visitor) {
    target = player;
    document.getElementById("note-title").textContent = `A bottle for ${player.seed}`;
    from.value = visitor;
    text.value = "";
    trap.value = "";
    count.textContent = "0";
    error.hidden = true;
    form.hidden = false;
    saved.hidden = true;
    done.hidden = true;
    dialog.showModal();
  };
}
