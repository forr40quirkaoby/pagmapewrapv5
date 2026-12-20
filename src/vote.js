const KEY_VOTE = "pe-wrapped:vote";
const KEY_VOTER = "pe-wrapped:voter";

function read(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {

  }
}

const randomId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export function initPoll({ poll }) {
  const form = document.getElementById("poll-form");
  const thanks = document.getElementById("poll-thanks");
  const options = document.getElementById("poll-options");
  const text = document.getElementById("poll-text");
  const submit = document.getElementById("poll-submit");
  const error = document.getElementById("poll-error");

  document.getElementById("next-title").textContent = poll.question;
  document.getElementById("poll-legend").textContent = poll.question;
  document.getElementById("poll-free").textContent = poll.freeText;

  if (read(KEY_VOTE) !== null) {
    thanks.hidden = false;
    return;
  }

  for (const option of poll.options) {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "season3";
    radio.value = option;
    radio.className = "sr-only";
    radio.addEventListener("change", () => (submit.disabled = false));
    label.append(radio, option);
    options.append(label);
  }
  form.hidden = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const choice = form.elements.season3?.value;
    if (!choice) return;
    let voter = read(KEY_VOTER);
    if (!voter) {
      voter = randomId();
      write(KEY_VOTER, voter);
    }
    submit.disabled = true;
    error.hidden = true;
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice, text: text.value.trim().slice(0, 200), voter }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Couldn't save your vote.");
      write(KEY_VOTE, JSON.stringify({ choice, at: Date.now() }));
      form.hidden = true;
      thanks.hidden = false;
    } catch (e) {
      error.textContent = e.message;
      error.hidden = false;
      submit.disabled = false;
    }
  });
}
