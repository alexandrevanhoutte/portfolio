import ProjectGrid from "@/app/_components/projectSection/ProjectGrid";
import { projects } from "@/app/_libs/projects";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import styles from "./projectSection.module.css";

const INITIAL_PROJECT_LIMIT = 4;

export default function ProjectSection() {
  return (
    <section data-section className={styles.projects} id="projects" aria-labelledby="projects-title">
      <div className={styles.container}>
        <hr className={styles.divider} aria-hidden="true" />
        <header className={styles.sectionIntro}>
          <h2 className={styles.heading} id="projects-title">Projects</h2>
          <p className={styles.intro}>
            A selection of backend systems, developer tools, and data-processing projects I have worked on.
          </p>
        </header>
        <ProjectGrid items={projects.slice(0, INITIAL_PROJECT_LIMIT)} />
        <div className={styles.actionContainer}>
          <Link className={styles.sectionLink} href="/projects">
            View all projects <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} />
          </Link>
        </div>
        <hr className={styles.divider} aria-hidden="true" />
      </div>
    </section>
  );
}
