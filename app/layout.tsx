import type { Metadata, Viewport } from "next";
import { Lato } from "next/font/google";
import { SiteChrome } from "@/components/chrome";
import { ShopProvider } from "@/components/shop-provider";
import "./globals.css";

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: { default: "FuchsiaFlower", template: "%s · FuchsiaFlower" },
  description: "A flower-only shop. This local prototype simulates delivery, payment, and accounts.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${lato.variable} antialiased`}>
      <body>
        <ShopProvider>
          <SiteChrome>{children}</SiteChrome>
        </ShopProvider>
      </body>
    </html>
  );
}
