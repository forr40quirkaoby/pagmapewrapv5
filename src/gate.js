const KEY_NAME = "pe-wrapped:name";
const KEY_FOUND = "pe-wrapped:found";

function read(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {

  }
}

export function validName(input, max) {
  const name = String(input ?? "").trim();
  return name.length >= 1 && name.length <= max ? name : null;
}

export const fill = (template, values) =>
  String(template).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

export function findPlayer(players, visitor) {
  const key = visitor.trim().toLowerCase();
  if (!key) return undefined;
  return players.find((p) => p.seed.toLowerCase() === key || p.name.toLowerCase() === key);
}

export function foundYou(players, visitor) {
  const match = findPlayer(players, visitor);
  if (!match || read(KEY_FOUND) === "1") return null;
  write(KEY_FOUND, "1");
  return match;
}

export function initGate({ copy, nameMax, onStart }) {
  const form = document.getElementById("gate-form");
  const input = document.getElementById("gate-name");
  const field = document.getElementById("gate-field");
  const known = document.getElementById("gate-known");
  const error = document.getElementById("gate-error");
  const reset = document.getElementById("gate-reset");

  let remembered = validName(read(KEY_NAME) ?? "", nameMax);

  const render = () => {
    known.hidden = !remembered;
    reset.hidden = !remembered;
    field.hidden = !!remembered;
    if (remembered) known.textContent = fill(copy.welcomeBack, { name: remembered });
  };
  render();
  form.classList.remove("loading");

  input.addEventListener("input", () => {
    error.hidden = true;
    input.removeAttribute("aria-invalid");
  });

  reset.addEventListener("click", () => {
    write(KEY_NAME, null);
    write(KEY_FOUND, null);
    remembered = null;
    input.value = "";
    render();
    input.focus();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = remembered ?? validName(input.value, nameMax);
    if (!name) {
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", "gate-error");
      input.focus();
      return;
    }
    write(KEY_NAME, name);
    onStart(name);
  });
}
