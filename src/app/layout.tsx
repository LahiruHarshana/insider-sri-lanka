import type { Metadata } from "next";
import { Geist, Inter } from "next/font/google";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-geist",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

function resolveMetadataBase(): URL | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return undefined;
  try {
    return new URL(raw);
  } catch {
    return undefined;
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title:
    "Insider Sri Lanka Hotel Management Institute | Hospitality & Tourism Education",
  description:
    "Building Sri Lanka's next generation of hospitality and tourism leaders from Bandarawela. Offering specialised programmes in Eco-Tourism, OTA Management, and Hospitality English.",
  keywords: [
    "Insider Sri Lanka",
    "Insider Sri Lanka Hotel Management Institute",
    "Bandarawela hospitality institute",
    "Sri Lanka eco-tourism course",
    "OTA management for hoteliers",
    "Hospitality English Sri Lanka",
  ],
  openGraph: {
    title: "Insider Sri Lanka Hotel Management Institute",
    description:
      "Building Sri Lanka's next generation of hospitality and tourism leaders.",
    type: "website",
    locale: "en_LK",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory text-ink">
        <SmoothScrollProvider>
          <ScrollProgress />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
