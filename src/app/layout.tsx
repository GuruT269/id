import type { Metadata } from "next";
import { Fraunces, Literata, Noto_Sans_Kannada, Outfit } from "next/font/google";
import "./globals.css";

const sans = Outfit({ subsets: ["latin"], variable: "--font-sans" });
const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const serif = Literata({ subsets: ["latin"], variable: "--font-serif" });
const kannada = Noto_Sans_Kannada({ subsets: ["kannada"], weight: ["400", "600", "700"], variable: "--font-kannada" });

export const metadata: Metadata = {
  title: "SAMANVAYA | NCET learning orbit",
  description: "An inclusive learning platform for learners, teachers, and families at Nagarjuna College of Engineering and Technology.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${serif.variable} ${kannada.variable}`}>
      <body>{children}</body>
    </html>
  );
}
