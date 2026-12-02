import ProjectGrid from "@/app/_components/projectSection/ProjectGrid";
import { projects } from "@/app/_libs/projects";
import type { Metadata } from "next";
import styles from "@/app/_components/projectSection/projectSection.module.css";
import pageStyles from "./projectsPage.module.css";

export const metadata: Metadata = {
  title: "Projects | Alexandre Vanhoutte",
  description: "Projects by Alexandre Vanhoutte, including backend systems, developer tools, and data-processing work.",
};

export default function ProjectsPage() {
  return (
    <section className={`${styles.container} ${pageStyles.projectPage}`}>
      <header className={pageStyles.sectionIntro}>
        <h1 className={styles.heading}>Projects</h1>
        <p className={styles.intro}>
          Backend systems, developer tools, and other projects I have worked on.
        </p>
      </header>
      <ProjectGrid items={projects} headingLevel="h2" eagerImageCount={2} />
    </section>
  );
}
