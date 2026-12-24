import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScroll } from "@/components/smooth-scroll";

const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "VeriClaim · Crash report to clear decision",
    template: "%s · VeriClaim",
  },
  description: "Car claims decided with cited evidence.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <head>
        {/* Without JavaScript the fade-ins never start, so show their content as is. */}
        <noscript dangerouslySetInnerHTML={{ __html: "<style>[data-fade]{opacity:1!important;transform:none!important}</style>" }} />
      </head>
      <body className="bg-vc-mist font-vc-sans text-[15px] leading-[1.55] text-vc-ink antialiased">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
