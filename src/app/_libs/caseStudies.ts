import { callioCaseStudy } from "@/app/_libs/callio";

export interface CaseStudyDiagram {
  type: "diagram";
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  wide?: boolean;
  loading?: "eager" | "lazy";
}

export type CaseStudyBlock =
  | {
      type: "section";
      title: string;
      paragraphs: string[];
      list?: string[];
      orderedList?: { label: string; text: string }[];
      subsections?: {
        title: string;
        paragraphs: string[];
        diagram?: CaseStudyDiagram;
      }[];
    }
  | {
      type: "image";
      src: string;
      alt: string;
      width: number;
      height: number;
      caption?: string;
    }
  | CaseStudyDiagram;

export interface CaseStudy {
  id: number;
  title: string;
  seoTitle?: string;
  introduction: string;
  description?: string;
  technologies: string[];
  engineeringFocus?: string[];
  links?: { label: string; href: string }[];
  blocks: CaseStudyBlock[];
  noIndex?: boolean;
}

export const caseStudies: CaseStudy[] = [callioCaseStudy];

export function getCaseStudy(id: number): CaseStudy | undefined {
  return caseStudies.find((caseStudy) => caseStudy.id === id);
}
