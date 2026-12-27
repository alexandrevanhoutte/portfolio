import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import DesktopNavigation from "@/app/_components/desktopNavigation/DesktopNavigation";
import MobileNavigation from "@/app/_components/mobileNavigation/MobileNavigation";
import FooterSection from "@/app/_components/footerSection/FooterSection";
import "./globals.css";
import styles from "./page.module.css";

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
    <html lang="en" data-scroll-behavior="smooth">
      <body className={manrope.className}>
        <a href="#main-content" className={styles.skipLink}>Skip to main content</a>
        <DesktopNavigation />
        <MobileNavigation />
        <div className={styles.page}>
          <div className={styles.pageContent}>
            <main id="main-content" tabIndex={-1}>
              <div id="top" />
              {children}
            </main>
            <FooterSection />
          </div>
        </div>
        {process.env.VERCEL_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
