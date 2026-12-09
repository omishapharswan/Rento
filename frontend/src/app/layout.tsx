import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

const dmSans = DM_Sans({ variable: "--font-dmsans", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Rento | Rent scooters, bikes and cars from local shops", template: "%s | Rento" },
  description:
    "Rento connects riders with verified local rental shops. Compare scooters, motorbikes and cars, book in minutes, and track everything in one place.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0e6b58",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="min-h-dvh font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
