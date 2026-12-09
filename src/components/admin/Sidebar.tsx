import { signOut } from "@/auth";

const items: { href: string; label: string; adminOnly?: boolean }[] = [
  { href: "#ringkasan", label: "Ringkasan & Metrik" },
  { href: "#kelola-harga", label: "Kelola Harga Komoditas" },
  { href: "#form-harga", label: "Input Harga" },
  { href: "#verifikasi-mitra", label: "Verifikasi Mitra Pembeli" },
  { href: "#kelola-mitra", label: "Kelola Data Mitra", adminOnly: true },
];

export default function Sidebar({
  name,
  scope,
  canManageBuyers = false,
}: {
  name: string;
  scope: string;
  canManageBuyers?: boolean;
}) {
  return (
    <aside className="w-full lg:w-[260px] shrink-0 bg-light-surface border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col justify-between p-6 lg:sticky lg:top-0 lg:h-screen">
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between gap-2">
          <a href="#ringkasan" className="text-headline-sm tracking-tight">
            TaniInfo.
          </a>
          <span className="inline-flex items-center rounded-full bg-light-surface-container px-2.5 py-1 text-label-sm font-mono uppercase text-light-on-surface-variant">
            Admin
          </span>
        </div>

        <nav aria-label="Navigasi panel admin" className="flex flex-col gap-1.5">
          {items.filter((item) => !item.adminOnly || canManageBuyers).map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md px-4 py-2.5 text-label-lg text-light-on-surface-variant transition-colors duration-150 ease-out hover:bg-light-surface-container-low hover:text-light-on-surface"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-md bg-light-surface-container-low p-4">
          <p className="text-title-md">{name}</p>
          <p className="text-body-sm text-light-on-surface-variant">{scope || "Admin"}</p>
        </div>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <button
            type="submit"
            className="w-full rounded-full border border-light-outline-variant px-5 py-2.5 text-label-lg transition-colors duration-150 ease-out hover:bg-light-surface-container-low"
          >
            Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
