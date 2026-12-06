import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The type scale adds sizes Tailwind doesn't ship (see @theme in globals.css).
// Without this, tailwind-merge reads text-meta as a colour and drops it next
// to text-white/50.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["xxs", "meta", "body"] } }
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
