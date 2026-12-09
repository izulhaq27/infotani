const dayKey = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(d);

export function formatRupiah(n: number) {
  return "Rp " + new Intl.NumberFormat("id-ID").format(n);
}

export function isStale(date: Date | string, hours = 24) {
  return Date.now() - new Date(date).getTime() > hours * 60 * 60 * 1000;
}

export function formatUpdate(date: Date | string) {
  const d = new Date(date);
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  if (dayKey(d) === dayKey(now)) {
    const time = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    })
      .format(d)
      .replace(":", ".");
    return `${time} WIB`;
  }
  if (dayKey(d) === dayKey(yesterday)) return "Kemarin";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export function priceStatus(p: { isAvailable: boolean; priceDate: Date | string }) {
  if (!p.isAvailable) return { label: "Data Belum Tersedia", tone: "neutral" as const };
  if (isStale(p.priceDate)) return { label: "Perlu Pembaruan (>24 Jam)", tone: "warning" as const };
  return { label: "Terverifikasi & Mutakhir", tone: "ok" as const };
}
