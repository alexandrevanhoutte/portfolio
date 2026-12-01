import { FadeIn } from "@/app/_components/fadeIn/FadeIn";
import styles from "./aboutMeSection.module.css";

export default function AboutMeSection() {
  return (
    <section className={styles.about} id="about-me" data-section>
      <div className={styles.container}>
        <hr className={styles.divider} aria-hidden="true" />
        <div className={styles.layout}>
          <div className={styles.headingCell}>
            <FadeIn duration="0.9s" delay="0.12s" y={16}>
              <h2 className={styles.heading}>About Me</h2>
            </FadeIn>
          </div>
          <div className={styles.textCell}>
            <FadeIn duration="0.85s" delay="0.08s" y={14}>
              <div className={styles.text}>
                <p>
                  I&apos;m a Senior Backend Engineer with 7 years of experience
                  designing, building, and operating production backend systems.
                  I work primarily with Go, PostgreSQL, Kubernetes, and AWS,
                  with a focus on distributed systems, reliability, scalability,
                  and performance optimization.
                </p>
                <p>
                  My experience includes backend architecture, technical
                  leadership, system integration, and event-driven architectures.
                  I&apos;ve built APIs, complex calculation workflows, and
                  time-series processing systems, with hands-on experience in
                  CI/CD, observability, and production troubleshooting.
                </p>
              </div>
            </FadeIn>
          </div>
          <div className={styles.expertiseCell}>
            <FadeIn duration="0.8s" delay="0.16s" y={12}>
              <p className={styles.expertise}>
                Backend Platforms / Distributed Systems / Event-Driven
                Architecture / Performance Optimization
              </p>
            </FadeIn>
          </div>
        </div>
        <hr className={styles.divider} aria-hidden="true" />
      </div>
    </section>
  );
}
