import { FadeIn } from "@/app/_components/fadeIn/FadeIn";
import { engineeringFocus, stackGroups } from "@/app/_libs/skills";
import styles from "./skills.module.css";

export default function SkillSection() {
  return (
    <section
      data-section
      className={styles.skillSection}
      id="skills"
      aria-labelledby="skills-title"
    >
      <div className={styles.container}>
        <hr className={styles.divider} aria-hidden="true" />
        <header className={styles.sectionHeader}>
          <FadeIn duration="0.9s" delay="0.12s" y={16}>
            <h2 className={styles.heading} id="skills-title">
              Technical Expertise
            </h2>
          </FadeIn>
          <FadeIn duration="0.85s" delay="0.08s" y={14}>
            <p className={styles.intro}>
              Backend engineer working mainly with Go, PostgreSQL, and
              Kubernetes. I also have production experience with TypeScript,
              NestJS, GraphQL, and AWS.
            </p>
          </FadeIn>
        </header>

        <FadeIn duration="0.9s" delay="0.16s" y={16}>
          <div className={styles.expertiseLayout}>
            <div className={styles.stack}>
              {stackGroups.map((group) => (
                <div key={group.title}>
                  <h3 className={styles.groupTitle}>{group.title}</h3>
                  <p className={styles.skillList}>
                    {group.skills.map((skill, index) => (
                      <span key={skill}>
                        {index > 0 && (
                          <span className={styles.separator}> · </span>
                        )}
                        {skill}
                      </span>
                    ))}
                  </p>
                </div>
              ))}
            </div>
            <div className={styles.secondary}>
              <div>
                <h3 className={styles.groupTitle}>{engineeringFocus.title}</h3>
                <ul className={styles.focusList}>
                  {engineeringFocus.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </FadeIn>

        <hr className={styles.divider} aria-hidden="true" />
      </div>
    </section>
  );
}
