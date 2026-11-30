import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Cherry_Bomb_One, Fraunces, Noto_Sans_Kannada, Outfit } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const sans = Outfit({ subsets: ["latin"], variable: "--font-sans" });
const cartoon = Cherry_Bomb_One({ weight: "400", subsets: ["latin"], variable: "--font-cartoon" });
const readable = Atkinson_Hyperlegible({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-readable" });
const kannada = Noto_Sans_Kannada({ subsets: ["kannada"], weight: ["400", "700"], variable: "--font-kannada" });

export const metadata: Metadata = {
  title: "SAMANVAYA | NCET",
  description: "An inclusive learning sky for learners, teachers and families at Nagarjuna College of Engineering and Technology.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="night" className={`${display.variable} ${sans.variable} ${cartoon.variable} ${readable.variable} ${kannada.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
