export interface SkillGroup {
  title: string;
  skills: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: "Backend Technologies",
    skills: ["Go", "Node.js", "TypeScript", "NestJS"],
  },
  {
    title: "Backend Engineering",
    skills: [
      "API Design",
      "Authentication",
      "Multi-tenancy",
      "Calculation Workflows",
      "Performance Optimization",
    ],
  },
  {
    title: "APIs and Contracts",
    skills: ["REST", "GraphQL", "gRPC", "Protobuf"],
  },
  {
    title: "Data and Search",
    skills: ["PostgreSQL", "TimescaleDB", "Elasticsearch", "Neo4j", "Redis"],
  },
  {
    title: "Events and Workflows",
    skills: ["Redpanda", "Temporal", "Event-Driven Processing"],
  },
  {
    title: "Platform and Observability",
    skills: [
      "AWS",
      "Docker",
      "Kubernetes",
      "GitHub Actions",
      "Argo CD",
      "Grafana",
    ],
  },
  {
    title: "AI & Developer Tools",
    skills: ["MCP", "OpenAI Codex", "OpenCode"],
  },
];
