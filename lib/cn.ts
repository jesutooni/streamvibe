import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Register the custom type scale, otherwise `text-body` is read as a colour
// and dropped when combined with something like `text-grey-60`.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: ["hero", "page", "section", "card", "question", "small-heading", "body", "label"],
        },
      ],
      rounded: [{ rounded: ["panel", "poster", "control"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
