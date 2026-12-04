import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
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
      className={`${cormorant.variable} ${jakarta.variable} h-full antialiased`}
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
