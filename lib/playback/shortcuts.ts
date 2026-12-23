export type PlayerAction =
  | "toggle"
  | "back"
  | "forward"
  | "volumeUp"
  | "volumeDown"
  | "mute"
  | "fullscreen"
  | "captions";

const keys: Record<string, PlayerAction> = {
  " ": "toggle",
  k: "toggle",
  j: "back",
  arrowleft: "back",
  l: "forward",
  arrowright: "forward",
  arrowup: "volumeUp",
  arrowdown: "volumeDown",
  m: "mute",
  f: "fullscreen",
  c: "captions",
};

type KeyInfo = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">;

/** Null when the key means nothing here, or belongs to the focused element. */
export function shortcutFor({ key, ctrlKey, metaKey, altKey }: KeyInfo, target: Element): PlayerAction | null {
  if (ctrlKey || metaKey || altKey) return null;
  if (target.closest("[role=menu], [role=dialog], textarea, select, [contenteditable]")) return null;

  const isSlider = target.matches("input[type=range]");
  if (target.matches("input") && !isSlider) return null;
  if (isSlider && key.startsWith("Arrow")) return null;
  if (key === " " && target.closest("button, a")) return null;
  return keys[key.toLowerCase()] ?? null;
}
