import { callioProject } from "@/app/_libs/callio";

export interface Project {
  id: number;
  name: string;
  category?: "professional" | "personal" | "academic";
  status?: string;
  githubUrl?: string;
  websiteUrl?: string;
  description: string;
  pictureUrl?: string;
  picturePosition?: string;
  technologies: string[];
}

export const projects: Project[] = [
    callioProject,
    {
      id: 8,
      name: "SaveEat",
      description:
        "A platform that helps stores sell unsold food instead of throwing it away.",
      pictureUrl: "/project-picture/saveeat.png",
      technologies: [
        "NestJS",
        "PostgreSQL",
        "Azure App Service",
        "Azure Blob Storage",
        "GitHub Actions",
      ],
    },
    {
      id: 7,
      name: "Construckit",
      description:
        "A collaboration platform for construction teams, focused on communication and approval workflows.",
      pictureUrl: "/project-picture/construckit.png",
      picturePosition: "center top",
      technologies: [
        "NestJS",
        "PostgreSQL",
        "Azure App Service",
        "Azure Blob Storage",
        "GitHub Actions",
      ],
    },
    {
      id: 6,
      name: "Markurz",
      description:
        "Easily create and send tasks, notes, and reminders to your favorite productivity apps.",
      pictureUrl: "/project-picture/markurz.png",
      technologies: [
        "NestJS",
        "PostgreSQL",
        "Azure App Service",
        "Azure Blob Storage",
        "GitHub Actions",
      ],
    },
    {
      id: 5,
      name: "Deepform",
      description:
        "A tool for running building-feasibility calculations from 3D models without writing code.",
      pictureUrl: "/project-picture/deepform.png",
      picturePosition: "center top",
      technologies: [
        "NestJS",
        "PostgreSQL",
        "AWS Lambda",
        "AWS CloudFront",
        "AWS S3",
        "AWS ECS/ECR",
        "GitHub Actions",
      ],
    },
    {
      id: 4,
      name: "BuilderFul",
      description:
        "A platform for designers to discover materials and request orders from multiple vendors in one place.",
      pictureUrl: "/project-picture/builderful.png",
      technologies: [
        "NestJS",
        "PostgreSQL",
        "AWS CloudFront",
        "AWS S3",
        "AWS ECS/ECR",
        "GitHub Actions",
      ],
    },
    {
      id: 3,
      name: "MOS NLP (Python Library)",
      description:
        "A Python library for preprocessing Korean content, managing crawled data, and viewing daily collection statistics.",
      pictureUrl: "/project-picture/mos-nlp.webp",
      technologies: ["Python", "Flask, then FastAPI", "PyPI Server", "Jenkins"],
    },
    {
      id: 2,
      name: "Spirit Hunter",
      description:
        "A mobile virtual-reality game using Google Cardboard and a smartwatch as input devices.",
      pictureUrl: "/project-picture/spirit-hunter.png",
      technologies: ["Android", "C++"],
    },
    {
      id: 1,
      name: "Cells Runner",
      websiteUrl: "https://v3.globalgamejam.org/2018/games/cells-runner",
      description:
        "A 2–4 player game set inside the human bloodstream, created during Global Game Jam 2018 for the theme “Transmission.”",
      pictureUrl: "/project-picture/cells-runner.png",
      technologies: ["Unity", "C#"],
    },
    {
      id: 0,
      name: "Portfolio",
      websiteUrl: "https://www.alexandrevanhoutte.com",
      description:
        "The portfolio you are currently viewing, built with Next.js and TypeScript.",
      pictureUrl: "/project-picture/portfolio.png",
      technologies: ["TypeScript", "Next.js", "HTML", "CSS"],
    },
  ];
