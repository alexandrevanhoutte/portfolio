import ActionLink from "@/app/_components/actionLink/ActionLink";
import type { Project } from "@/app/_libs/projects";
import { getCaseStudy } from "@/app/_libs/caseStudies";
import Image from "next/image";
import Link from "next/link";
import actionStyles from "@/app/_components/actionLink/actionLink.module.css";
import styles from "./projectGrid.module.css";

export default function ProjectGrid({
  items,
  headingLevel = "h3",
  eagerImageCount = 0,
}: {
  items: Project[];
  headingLevel?: "h2" | "h3";
  eagerImageCount?: number;
}) {
  const Heading = headingLevel;
  return (
    <div className={styles.projectsGrid}>
      {items.map((project, index) => {
        const caseStudy = getCaseStudy(project.id);
        return (
          <article
            className={`${styles.projectCard} ${!project.pictureUrl ? styles.withoutImage : ""}`}
            key={project.id}
          >
            {project.pictureUrl && (
              <div className={styles.imageFrame}>
                <Image
                  className={styles.image}
                  src={project.pictureUrl}
                  fill
                  style={{ objectPosition: project.picturePosition }}
                  sizes="(max-width: 767px) 100vw, (max-width: 1380px) 50vw, 660px"
                  loading={index < eagerImageCount ? "eager" : "lazy"}
                  alt={`${project.name} project image`}
                />
              </div>
            )}
            <div className={styles.cardBody}>
              <Heading className={styles.projectName}>{project.name}</Heading>
              <p className={styles.description}>{project.description}</p>
              {project.technologies.length > 0 && (
                <ul
                  className={styles.technologies}
                  aria-label={`Technologies used for ${project.name}`}
                >
                  {project.technologies.map((technology) => (
                    <li key={technology}>{technology}</li>
                  ))}
                </ul>
              )}
              {(caseStudy || project.githubUrl || project.websiteUrl) && (
                <div className={styles.links}>
                  {caseStudy && (
                    <Link
                      href={`/projects/${String(project.id)}`}
                      className={actionStyles.actionLink}
                      aria-label={`Read ${project.name} case study`}
                    >
                      Read case study
                    </Link>
                  )}
                  {project.githubUrl && (
                    <ActionLink href={project.githubUrl} external aria-label={`View ${project.name} on GitHub`}>
                      GitHub
                    </ActionLink>
                  )}
                  {project.websiteUrl && (
                    <ActionLink href={project.websiteUrl} external aria-label={`View ${project.name} project`}>
                      View project
                    </ActionLink>
                  )}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
