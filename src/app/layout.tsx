import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Spline_Sans_Mono } from "next/font/google";
import PublicLoadingIndicator from "@/components/landing/PublicLoadingIndicator";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});
const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-spline-mono",
});

export const metadata: Metadata = {
  title: "TaniInfo",
  description: "Sistem Informasi Harga dan Pemasaran Hasil Pertanian",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${splineMono.variable}`}>
      <body className="font-sans antialiased">
        <PublicLoadingIndicator />
        {children}
      </body>
    </html>
  );
}
