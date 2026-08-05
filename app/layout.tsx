import type { Metadata } from "next";
import { M_PLUS_2 } from "next/font/google";
import "./globals.css";

const mplus2 = M_PLUS_2({
  weight: ["500", "700"],
  display: "swap",
  variable: "--font-mplus2",
  preload: false,
});

export const metadata: Metadata = {
  title: "ismsx",
  description: "Isshin Tanaka — Motion Graphics Designer",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={mplus2.variable}>
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/qnu0sxs.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
