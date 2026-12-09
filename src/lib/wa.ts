// "0812-3456-7890" -> "6281234567890"
export function normalizeWa(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return "62" + digits;
}

// "6281234567890" -> "0812-3456-7890" (untuk ditampilkan)
export function displayWa(normalized: string): string {
  const local = normalized.startsWith("62") ? "0" + normalized.slice(2) : normalized;
  return local.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}

// Tautan wa.me dengan pesan awal yang sudah terisi (dipakai halaman user)
export function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
