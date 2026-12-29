import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { clerkEnabled } from "@/lib/env";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Folio — set a page, print it live",
  description:
    "Folio turns a prompt into a one-page website you can edit, save, and publish.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} h-full`}>
      <body className="min-h-full">
        {clerkEnabled() ? <ClerkProvider>{children}</ClerkProvider> : children}
      </body>
    </html>
  );
}
