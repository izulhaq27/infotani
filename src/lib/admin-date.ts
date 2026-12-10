export type AdminDatePeriod = "all" | "today" | "yesterday" | "custom";

export function jakartaDateKey(value: Date | string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function adminDateLabel(value: Date | string, now = new Date()): string {
  const dateKey = jakartaDateKey(value);
  const todayKey = jakartaDateKey(now);
  const dayDifference =
    (Date.parse(`${todayKey}T00:00:00Z`) - Date.parse(`${dateKey}T00:00:00Z`)) /
    (24 * 60 * 60 * 1000);
  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));

  if (dayDifference === 0) return `Hari ini · ${formattedDate}`;
  if (dayDifference === 1) return `Kemarin · ${formattedDate}`;
  return formattedDate;
}

export function matchesAdminDate(
  value: Date | string,
  period: AdminDatePeriod,
  selectedDate: string,
  now = new Date()
): boolean {
  const dateKey = jakartaDateKey(value);
  if (period === "all") return true;
  if (period === "today") return dateKey === jakartaDateKey(now);
  if (period === "yesterday") {
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    return dateKey === jakartaDateKey(yesterday);
  }
  return selectedDate !== "" && dateKey === selectedDate;
}
