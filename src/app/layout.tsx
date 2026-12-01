import type { Metadata } from "next";
import { Manrope } from "next/font/google";

export const metadata: Metadata = {
  title: "Alexandre Vanhoutte - Senior Backend Engineer - Portfolio",
  description:
    "Alexandre Vanhoutte is a senior backend engineer focused on reliability, performance, and data processing.",
  authors: { name: "Alexandre Vanhoutte" },
  robots: "index, follow",
};

const manrope = Manrope({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={manrope.className}>
        {children}
      </body>
    </html>
  );
}
