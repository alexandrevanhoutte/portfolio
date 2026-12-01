export interface SkillGroup {
  title: string;
  skills: string[];
}

export const stackGroups: SkillGroup[] = [
  {
    title: "Backend",
    skills: [
      "Go",
      "TypeScript",
      "NestJS",
      "Node.js",
      "REST",
      "GraphQL",
      "gRPC",
      "Protobuf",
      "API Design",
    ],
  },
  {
    title: "Data",
    skills: [
      "PostgreSQL",
      "TimescaleDB",
      "ClickHouse",
      "Elasticsearch",
      "Neo4j",
      "Redis",
    ],
  },
  {
    title: "Platform & Observability",
    skills: [
      "AWS",
      "Kubernetes",
      "Docker",
      "GitHub Actions",
      "Argo CD",
      "Grafana",
    ],
  },
  {
    title: "Event Streaming & Workflows",
    skills: ["Kafka/Redpanda", "Temporal"],
  },
  {
    title: "AI & Developer Tools",
    skills: ["MCP", "OpenAI Codex", "OpenCode"],
  },
];

export const engineeringFocus: SkillGroup = {
  title: "Engineering Focus",
  skills: [
    "Distributed Systems",
    "Event-Driven Architecture",
    "Calculation Workflows",
    "Time-Series Processing",
    "Performance Optimization",
    "Authentication",
    "Multi-tenancy",
  ],
};
