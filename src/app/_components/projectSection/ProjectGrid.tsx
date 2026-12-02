import ActionLink from "@/app/_components/actionLink/ActionLink";
import type { Project } from "@/app/_libs/projects";
import Image from "next/image";
import styles from "./projectGrid.module.css";

export default function ProjectGrid({
  items,
  headingLevel = "h3",
}: {
  items: Project[];
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <div className={styles.projectsGrid}>
      {items.map((project) => (
        <article className={styles.projectCard} key={project.id}>
          {project.pictureUrl && (
            <div className={styles.imageFrame}>
              <Image
                className={styles.image}
                src={project.pictureUrl}
                fill
                style={{ objectPosition: project.picturePosition }}
                sizes="(max-width: 767px) 100vw, (max-width: 1380px) 50vw, 660px"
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
            {(project.githubUrl || project.websiteUrl) && (
              <div className={styles.links}>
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
      ))}
    </div>
  );
}
