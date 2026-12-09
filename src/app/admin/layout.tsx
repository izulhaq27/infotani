import { redirect } from "next/navigation";
import { auth } from "@/auth";
import Sidebar from "@/components/admin/Sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = session.user as {
    name?: string | null;
    regionScope?: string;
    role?: string;
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar
        name={user.name ?? "Admin"}
        scope={user.regionScope ?? ""}
        canManageBuyers={user.role === "admin"}
      />
      <main className="flex-1 min-w-0 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl">
        {children}
      </main>
    </div>
  );
}
