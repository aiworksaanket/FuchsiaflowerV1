import type { Metadata } from "next";
import { Bodoni_Moda, Lato } from "next/font/google";
import { SiteChrome } from "@/components/chrome";
import { ShopProvider } from "@/components/shop-provider";
import "./globals.css";

const display = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni", display: "swap" });
const sans = Lato({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lato", display: "swap" });

export const metadata: Metadata = {
  title: { default: "FuchsiaFlower", template: "%s · FuchsiaFlower" },
  description: "A flower-only shop. This local prototype simulates delivery, payment, and accounts.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} antialiased`}>
      <body>
        <ShopProvider>
          <SiteChrome>{children}</SiteChrome>
        </ShopProvider>
      </body>
    </html>
  );
}
