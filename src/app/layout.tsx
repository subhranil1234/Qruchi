import type { Metadata, Viewport } from "next";
import {
  Hind_Siliguri,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import { GooeyFilterSvg } from "@/components/ui/BlobButton";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "QRUCHI — Digital Menu Experience",
  description:
    "Tradition meets technology. Scan, browse, and customise dishes instantly with QRUCHI's Bengali-rooted digital menu platform.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF6EF" },
    { media: "(prefers-color-scheme: dark)", color: "#10271D" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${hindSiliguri.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GooeyFilterSvg />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
