import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: string;
    regionScope?: string;
  }
  interface Session {
    user: { role?: string; regionScope?: string } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    regionScope?: string;
  }
}