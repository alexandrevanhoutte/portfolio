import ProjectGrid from "@/app/_components/projectSection/ProjectGrid";
import { projects } from "@/app/_libs/projects";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/app/_components/projectSection/projectSection.module.css";

export const metadata: Metadata = {
  title: "Projects | Alexandre Vanhoutte",
  description: "Projects by Alexandre Vanhoutte, including backend systems, developer tools, and data-processing work.",
};

export default function ProjectsPage() {
  return (
    <section className={`${styles.container} ${styles.projectPage}`}>
      <Link href="/#projects" className={`${styles.sectionLink} ${styles.backLink}`}>
        <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.75} />
        Back to home
      </Link>
      <header className={styles.sectionIntro}>
        <h1 className={styles.heading}>Projects</h1>
        <p className={styles.intro}>
          Backend systems, developer tools, and other projects I have worked on.
        </p>
      </header>
      <ProjectGrid items={projects} />
    </section>
  );
}
