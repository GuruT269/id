import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SAMANVAYA | NCET Adaptive Learning Platform",
  description:
    "An inclusive and supportive digital learning environment for learners with intellectual disabilities. Learning. Growth. Harmony.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
