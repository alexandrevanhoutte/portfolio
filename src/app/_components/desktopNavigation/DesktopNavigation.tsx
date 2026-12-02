"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  navigateToSection,
  navigationItems,
} from "@/app/_libs/navigation";
import styles from "./desktopNavigation.module.css";

export default function DesktopNavigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const updateScrolledState = () => {
      setIsScrolled(window.scrollY > 24);
    };

    updateScrolledState();

    window.addEventListener("scroll", updateScrolledState, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", updateScrolledState);
    };
  }, []);

  return (
    <header
      className={`${styles.desktopHeader} ${
        isScrolled ? styles.desktopHeaderScrolled : ""
      }`}
    >
      <nav className={styles.navigation} aria-label="Primary navigation">
        <Link
          href={pathname === "/" ? "#top" : "/#top"}
          className={styles.brand}
          onClick={(event) => {
            if (pathname === "/" && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
              event.preventDefault();
              navigateToSection("#top");
            }
          }}
        >
          AV<span className={styles.brandDot}>.</span>
        </Link>

        <ul className={styles.navigationList}>
          {navigationItems.map((item) => (
            <li key={item.href}>
              <Link
                href={pathname === "/" ? item.href : `/${item.href}`}
                className={styles.navigationLink}
                onClick={(event) => {
                  if (pathname === "/" && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                    event.preventDefault();
                    navigateToSection(item.href);
                  }
                }}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href="/files/alexandre-vanhoutte-cv.pdf"
              className={styles.navigationLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open CV (PDF) in a new tab"
            >
              CV
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
