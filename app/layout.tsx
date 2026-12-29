import type { Metadata, Viewport } from "next";
import { Audiowide, Exo_2, Handjet } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const title = Audiowide({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-title" });
const body = Exo_2({ subsets: ["latin", "latin-ext"], variable: "--font-body" });
const lcd = Handjet({ subsets: ["latin", "latin-ext"], variable: "--font-lcd" });

export const metadata: Metadata = {
  title: "Bezpieczna winda",
  description: "Sprawdź, o której wyjść z domu, żeby nie spotkać sąsiada w windzie.",
};

export const viewport: Viewport = { themeColor: "#b9cbe0" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl" className={`${title.variable} ${body.variable} ${lcd.variable}`}>
      <body>{children}</body>
    </html>
  );
}
