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
                  I&apos;m a Senior Backend Engineer with 7 years of experience.
                  Originally from France, I&apos;ve been living and working in
                  Seoul since 2019. I started out working on Korean language
                  processing and search APIs, then worked as a Lead Backend
                  Engineer at Qwerky before joining Glassdome to work on carbon
                  accounting and industrial software.
                </p>
                <p>
                  I mainly work with Go, PostgreSQL, and Kubernetes. Much of my
                  recent work has involved distributed systems, complex
                  calculation workflows, time-series data processing, and database
                  optimization. I enjoy understanding how systems work, finding
                  performance bottlenecks, and improving existing backend services.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
        <hr className={styles.divider} aria-hidden="true" />
      </div>
    </section>
  );
}
