import { cn } from "./utils";

/**
 * Shared Tailwind classes for text inputs, selects, and textareas — readable in light & dark mode.
 */
export const formFieldBaseClass = cn(
  "rounded-xl border transition-all duration-200",
  /* Light */
  "bg-white text-black placeholder:text-gray-500 shadow-sm",
  "border-slate-200 hover:border-slate-300",
  /* Dark — avoid pure white fields */
  "dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400 dark:border-gray-700 dark:shadow-none",
  "dark:hover:border-gray-600",
  /* Focus — green ring, high contrast */
  "focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-white",
  "dark:focus:ring-green-500 dark:focus:ring-offset-gray-900 dark:focus:border-transparent"
);

export const formFieldInputClass = cn(
  formFieldBaseClass,
  "flex h-10 w-full px-3 py-2 text-sm",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-black dark:file:text-white"
);

export const formFieldSelectClass = cn(
  formFieldBaseClass,
  "h-10 w-full min-w-[140px] px-3 text-sm",
  "disabled:cursor-not-allowed disabled:opacity-50"
);

export const formFieldTextareaClass = cn(
  formFieldBaseClass,
  "w-full min-h-[100px] px-3 py-2 text-sm resize-y",
  "disabled:cursor-not-allowed disabled:opacity-50"
);
