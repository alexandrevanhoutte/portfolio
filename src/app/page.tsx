import AboutMeSection from "@/app/_components/aboutMeSection/AboutMeSection";
import ContactSection from "@/app/_components/contactSection/ContactSection";
import ExperienceSection from "@/app/_components/experienceSection/ExperienceSection";
import HeaderSection from "@/app/_components/headerSection/HeaderSection";
import ProjectSection from "@/app/_components/projectSection/ProjectSection";
import SkillSection from "@/app/_components/skillSection/SkillSection";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.content}>
      <HeaderSection />
      <AboutMeSection />
      <ExperienceSection />
      <SkillSection />
      <ProjectSection />
      <ContactSection />
    </div>
  );
}
