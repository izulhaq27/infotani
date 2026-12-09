import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  async function login(formData: FormData) {
    "use server";
    try {
      await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirectTo: "/admin",
      });
    } catch (e) {
      if (e instanceof AuthError) redirect("/login?error=1");
      throw e; // redirect sukses juga berupa "error" internal Next.js, jangan ditelan
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form
        action={login}
        className="w-full max-w-sm rounded-lg border border-light-outline-variant bg-light-surface p-8 flex flex-col gap-4"
      >
        <h1 className="text-headline-sm">TaniInfo Admin</h1>
        {error && (
          <p className="rounded-sm bg-light-warning-container px-3 py-2 text-body-sm text-light-on-warning-container">
            Email atau password salah.
          </p>
        )}
        <label className="flex flex-col gap-1 text-label-lg">
          Email
          <input name="email" type="email" required
            className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md font-normal" />
        </label>
        <label className="flex flex-col gap-1 text-label-lg">
          Password
          <input name="password" type="password" required
            className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md font-normal" />
        </label>
        <button type="submit"
          className="rounded-full bg-lime-accent px-5 py-3 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95">
          Masuk
        </button>
      </form>
    </main>
  );
}
