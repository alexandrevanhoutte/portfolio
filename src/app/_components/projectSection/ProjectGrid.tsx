import ActionLink from "@/app/_components/actionLink/ActionLink";
import type { Project } from "@/app/_libs/projects";
import Image from "next/image";
import styles from "./projectSection.module.css";

export default function ProjectGrid({ items }: { items: Project[] }) {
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
            <h3 className={styles.projectName}>{project.name}</h3>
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
