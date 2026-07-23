import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Triggers a browser download of a File object that was picked via a file
 * input. Creates a temporary Object URL, clicks a hidden anchor, then revokes
 * the URL so memory is freed.
 */
export function downloadFile(file: File, filename?: string): void {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename ?? file.name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Formats a date string into a human-friendly relative timestamp.
 * Returns "Today", "Yesterday", "N days ago" (up to 6), or "15 Jul 2026".
 */
export function formatRelativeDate(dateStr: string | undefined | null): string {
  if (!dateStr) return "No activity";

  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "No activity";

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffMs = todayStart.getTime() - dateStart.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays >= 2 && diffDays <= 6) return `${diffDays} days ago`;
  if (diffDays >= 7 && diffDays <= 13) return "1 week ago";
  if (diffDays >= 14 && diffDays <= 27) return `${Math.floor(diffDays / 7)} weeks ago`;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Formats a PRN string to a clean 10-digit display format.
 * e.g. "PRN2025005" → "PRN: 2025000005", "2025005" → "PRN: 2025000005"
 */
export function formatPRN(prn: string): string {
  // Extract digits from the PRN
  const digits = prn.replace(/\D/g, "");
  // Pad to 10 digits
  const padded = digits.padStart(10, "0");
  return `PRN: ${padded}`;
}
