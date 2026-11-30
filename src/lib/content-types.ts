import { z } from "zod";

export const LevelId = z.enum(["beginner", "intermediate", "advanced", "expert"]);
export type LevelId = z.infer<typeof LevelId>;

export const ReferenceSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  kind: z.enum(["official", "trailhead", "release-notes", "architect", "supporting"]).default("official"),
});

export const RubricConceptSchema = z.object({
  label: z.string(),
  keywords: z.array(z.string()).min(1),
  weight: z.number().default(1),
  explain: z.string().optional(),
});

export const MisconceptionSchema = z.object({
  patterns: z.array(z.string()).min(1),
  explanation: z.string(),
  critical: z.boolean().default(false),
});

export const CheckpointSchema = z.object({
  id: z.string(),
  after: z.string(), // section id the checkpoint is placed after
  kind: z.enum(["text", "code"]).default("text"),
  question: z.string(),
  starter: z.string().optional(),
  language: z.string().optional(),
  passScore: z.number().default(70),
  rubric: z.object({
    concepts: z.array(RubricConceptSchema).min(1),
    misconceptions: z.array(MisconceptionSchema).default([]),
  }),
  codeRules: z.array(z.string()).optional(), // ids from the Apex analyzer for code checkpoints
  ideal: z.string(),
});
export type Checkpoint = z.infer<typeof CheckpointSchema>;

export const QuizQuestionSchema = z.object({
  q: z.string(),
  options: z.array(z.string()).min(2),
  answer: z.union([z.number(), z.array(z.number())]),
  explanation: z.string(),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

export const InterviewQSchema = z.object({
  q: z.string(),
  a: z.string(),
  level: z.enum(["beginner", "intermediate", "advanced", "architect"]).default("intermediate"),
});

export const LessonFrontmatterSchema = z.object({
  slug: z.string(),
  title: z.string(),
  module: z.string(),
  level: LevelId,
  duration: z.number(),
  roles: z.array(z.enum(["admin", "developer", "architect"])).default(["admin", "developer", "architect"]),
  verifiedOn: z.string(),
  featureStatus: z.enum(["GA", "Beta", "Pilot", "Deprecated", "Mixed"]).default("GA"),
  statusNote: z.string().optional(),
  outdatedNote: z.string().optional(), // set in frontmatter to flag a lesson as possibly outdated
  releaseTag: z.string().optional(),
  objectives: z.array(z.string()).min(1),
  references: z.array(ReferenceSchema).default([]),
  checkpoints: z.array(CheckpointSchema).default([]),
  quiz: z.array(QuizQuestionSchema).default([]),
  interview: z.array(InterviewQSchema).default([]),
  related: z.array(z.string()).default([]), // glossary term ids
});
export type LessonFrontmatter = z.infer<typeof LessonFrontmatterSchema>;

/** The canonical 16-part lesson structure. Body headings map onto these ids. */
export const LESSON_SECTIONS = [
  { id: "objectives", title: "Learning objectives" },
  { id: "concept", title: "Concept introduction" },
  { id: "scenario", title: "Business scenario" },
  { id: "architecture", title: "Architecture" },
  { id: "technical", title: "Technical explanation" },
  { id: "implementation", title: "Step-by-step implementation" },
  { id: "admin", title: "Admin approach" },
  { id: "developer", title: "Developer approach" },
  { id: "example", title: "Real-world example" },
  { id: "mistakes", title: "Common mistakes" },
  { id: "troubleshooting", title: "Troubleshooting" },
  { id: "best-practices", title: "Best practices" },
  { id: "lab", title: "Hands-on lab" },
  { id: "checkpoint", title: "Knowledge checkpoint" },
  { id: "assessment", title: "Practical assessment" },
  { id: "interview", title: "Interview questions" },
  { id: "complete", title: "Lesson completion" },
] as const;
export type SectionId = (typeof LESSON_SECTIONS)[number]["id"];

export interface LessonSection {
  id: string;
  title: string;
  markdown: string;
}

export interface Lesson extends LessonFrontmatter {
  sections: LessonSection[];
  source: "file";
}

export interface CurriculumLessonRef {
  slug: string;
  title: string;
  level: LevelId;
  status: "full" | "planned";
  objectives?: string[];
}
export interface CurriculumModule {
  id: string;
  part: "A" | "B" | "C";
  number: number;
  title: string;
  level: LevelId;
  summary: string;
  lessons: CurriculumLessonRef[];
}
export interface LearningPath {
  id: "admin" | "developer" | "architect";
  title: string;
  tagline: string;
  focus: string;
  approach: string;
  stages: { title: string; lessons: string[] }[];
}
export interface Curriculum {
  verifiedOn: string;
  releaseContext: string;
  levels: { id: LevelId; label: string; order: number }[];
  parts: { id: "A" | "B" | "C"; title: string; section: string }[];
  modules: CurriculumModule[];
  paths: LearningPath[];
}
