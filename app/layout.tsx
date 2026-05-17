import type { Metadata } from "next";
import { Oswald } from "next/font/google";
import type { ReactNode } from "react";
import { ChatPlaceholder } from "@/components/ChatPlaceholder";
import "./globals.css";

const heading = Oswald({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ironclad Workouts",
  description:
    "Plan strength training around the equipment you have, with clear options and an accessible experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className={`${heading.variable} bg-surface`}>
      <body className="min-h-screen bg-surface font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-brand focus:bg-foreground focus:px-4 focus:py-2 focus:text-black focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-surface"
        >
          Skip to main content
        </a>
        {children}
        <ChatPlaceholder />
      </body>
    </html>
  );
}
