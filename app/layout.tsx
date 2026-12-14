import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "DevVault — Your developer knowledge, organised",
  description: "A fast, local-first workspace for code snippets and technical notes.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}