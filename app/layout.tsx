import type { Metadata } from "next";
import { M_PLUS_2 } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const GA_ID = "G-3ZC98P6F4P";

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
      <body>
        {children}
        {process.env.NODE_ENV === "production" && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
