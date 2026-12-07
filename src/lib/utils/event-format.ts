export function formatEventPrice(price: string): string {
  const value = Number(price);
  if (!Number.isFinite(value) || value <= 0) return "Free";
  return `QAR ${value % 1 === 0 ? value.toFixed(0) : value.toFixed(2)}`;
}

export function formatEventDateBadge(isoDate: string): { month: string; day: string } | null {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  return {
    month: date.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: date.toLocaleDateString("en-US", { day: "2-digit" }),
  };
}

export function formatEventDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime())) return "";

  const dateFmt: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
  const timeFmt: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
  const sameDay = !Number.isNaN(end.getTime()) && start.toDateString() === end.toDateString();

  if (Number.isNaN(end.getTime())) {
    return start.toLocaleDateString("en-US", dateFmt);
  }

  if (sameDay) {
    return `${start.toLocaleDateString("en-US", dateFmt)} · ${start.toLocaleTimeString(
      "en-US",
      timeFmt
    )} – ${end.toLocaleTimeString("en-US", timeFmt)}`;
  }

  return `${start.toLocaleDateString("en-US", dateFmt)} – ${end.toLocaleDateString("en-US", dateFmt)}`;
}
