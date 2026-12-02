"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { MoveHorizontal } from "lucide-react";
import styles from "./caseStudy.module.css";

export default function ScrollableDiagram({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateOverflow = () => {
      setHasOverflow(container.scrollWidth > container.clientWidth);
    };
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(container);
    if (container.firstElementChild) observer.observe(container.firstElementChild);
    updateOverflow();

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        className={styles.scrollableFigure}
        tabIndex={hasOverflow ? 0 : -1}
        role={hasOverflow ? "region" : undefined}
        aria-label={hasOverflow ? "Scrollable diagram" : undefined}
      >
        {children}
      </div>
      {hasOverflow && (
        <span className={styles.scrollHint}>
          Scroll horizontally
          <MoveHorizontal aria-hidden="true" size={14} strokeWidth={1.5} />
        </span>
      )}
    </>
  );
}
