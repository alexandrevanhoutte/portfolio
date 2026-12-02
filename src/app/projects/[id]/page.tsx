import ActionLink from "@/app/_components/actionLink/ActionLink";
import { caseStudies, getCaseStudy } from "@/app/_libs/caseStudies";
import type { CaseStudyBlock } from "@/app/_libs/caseStudies";
import { projects } from "@/app/_libs/projects";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import sectionStyles from "@/app/_components/projectSection/projectSection.module.css";
import styles from "./caseStudy.module.css";

type PageProps = { params: Promise<{ id: string }> };

function Figure({ block }: { block: Extract<CaseStudyBlock, { src: string }> }) {
  const isWide = block.type === "diagram" && block.wide;
  return (
    <figure className={`${styles.figure} ${block.type === "image" ? styles.readingFigure : ""}`}>
      <div
        className={isWide ? styles.scrollableFigure : undefined}
        tabIndex={isWide ? 0 : undefined}
        role={isWide ? "region" : undefined}
        aria-label={isWide ? "Scrollable diagram" : undefined}
      >
        <Image
          src={block.src}
          alt={block.alt}
          width={block.width}
          height={block.height}
          sizes={
            isWide
              ? "900px"
              : block.type === "image"
                ? "(max-width: 768px) calc(100vw - 40px), 680px"
                : "(max-width: 768px) calc(100vw - 40px), 600px"
          }
          className={`${styles.image} ${block.type === "diagram" ? styles.diagram : ""} ${isWide ? styles.wideDiagram : ""}`}
        />
      </div>
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  );
}

function Paragraph({ text }: { text: string }) {
  return (
    <p>
      {text.split(/(`[^`]+`)/g).map((part, index) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code key={index}>{part.slice(1, -1)}</code>
        ) : part,
      )}
    </p>
  );
}

export function generateStaticParams() {
  return caseStudies.map(({ id }) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const caseStudy = /^(0|[1-9]\d*)$/.test(id) && Number.isSafeInteger(Number(id))
    ? getCaseStudy(Number(id))
    : undefined;

  if (!caseStudy) return {};

  return {
    title: `${caseStudy.title} | Alexandre Vanhoutte`,
    description: caseStudy.description ?? caseStudy.introduction,
    ...(caseStudy.noIndex && { robots: { index: false, follow: false } }),
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { id } = await params;
  const caseStudy = /^(0|[1-9]\d*)$/.test(id) && Number.isSafeInteger(Number(id))
    ? getCaseStudy(Number(id))
    : undefined;

  if (!caseStudy) notFound();

  const githubUrl = projects.find((project) => project.id === caseStudy.id)?.githubUrl;
  const otherLinks = caseStudy.links?.filter((link) => link.href !== githubUrl);

  return (
    <article className={styles.article}>
      <div className={styles.readingColumn}>
        <nav className={styles.navigation} aria-label="Case study navigation">
          <Link href="/projects" className={`${sectionStyles.sectionLink} ${styles.backLink}`}>
            <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.75} />
            Back to projects
          </Link>
          {githubUrl && (
            <ActionLink href={githubUrl} external className={styles.githubLink}>
              View on GitHub
            </ActionLink>
          )}
        </nav>
        <header className={styles.header}>
          <h1>{caseStudy.title}</h1>
          <p className={styles.introduction}>{caseStudy.introduction}</p>
          <div className={styles.headerGroup}>
            <p className={styles.headerLabel}>Technologies</p>
            <p className={styles.technologies}>{caseStudy.technologies.join(" · ")}</p>
          </div>
          {caseStudy.engineeringFocus && caseStudy.engineeringFocus.length > 0 && (
            <div className={styles.headerGroup}>
              <p className={styles.headerLabel}>Engineering focus</p>
              <p className={styles.technologies}>{caseStudy.engineeringFocus.join(" · ")}</p>
            </div>
          )}
        </header>
      </div>
      {caseStudy.blocks.map((block, index) =>
        block.type === "section" ? (
          <section className={`${styles.readingColumn} ${styles.section}`} key={index}>
            <h2>{block.title}</h2>
            {block.paragraphs.map((paragraph, paragraphIndex) => (
              <Paragraph key={paragraphIndex} text={paragraph} />
            ))}
            {block.list && (
              <ul>
                {block.list.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
              </ul>
            )}
            {block.orderedList && (
              <ol>
                {block.orderedList.map((item) => (
                  <li key={item.label}><strong>{item.label}</strong> {item.text}</li>
                ))}
              </ol>
            )}
            {block.subsections?.map((subsection) => (
              <div className={styles.subsection} key={subsection.title}>
                <h3>{subsection.title}</h3>
                {subsection.paragraphs.map((paragraph, paragraphIndex) => (
                  <Paragraph key={paragraphIndex} text={paragraph} />
                ))}
                {subsection.diagram && <Figure block={subsection.diagram} />}
              </div>
            ))}
          </section>
        ) : (
          <Figure block={block} key={index} />
        ),
      )}
      {otherLinks && otherLinks.length > 0 && (
        <div className={styles.readingColumn}>
          <div className={styles.links}>
            {otherLinks.map((link) => (
              <ActionLink key={link.href} href={link.href} external>
                {link.label}
              </ActionLink>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
