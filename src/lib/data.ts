import "server-only";
import { readYaml, readMarkdown } from "./content";
import type { QuizQuestion } from "./content-types";
import { getLesson } from "./content";

export type GlossaryTerm = { id: string; term: string; simple: string; technical: string; example: string; usecase: string; related: string[]; lessons: string[] };
export const getGlossary = () => readYaml<GlossaryTerm[]>("glossary.yaml");

export type InterviewQ = { id: string; track: string; type: string; q: string; a: string; keyPoints: string[] };
export const getInterview = () => readYaml<{ tracks: { id: string; title: string; focus: string }[]; questions: InterviewQ[] }>("interview.yaml");

export type CertPractice = { domain: string; q: string; options: string[]; answer: number; explanation: string };
export type Cert = {
  id: string; name: string; formerly?: string; officialUrl: string; audience: string;
  logistics: Record<string, string>; domains: { name: string; weight: number; lessons: string[]; topics: string }[];
  domainsNote?: string; notExpected?: string[]; studyPlan: { week: number; focus: string; do: string[] }[];
  revision: string[]; practice: CertPractice[];
};
export const getCerts = () => readYaml<{ verifiedOn: string; disclaimer: string; certifications: Cert[]; related: { name: string; note: string }[] }>("certifications.yaml");

export type ResourceItem = { title: string; url: string; kind: string; note?: string };
export const getResources = () => readYaml<{ verifiedOn: string; groups: { title: string; items: ResourceItem[] }[]; releaseTimeline: { date: string; item: string }[] }>("resources.yaml");

export type ProjectTask = { id: string; label: string; mode: "design" | "simulated" | "org" };
export type ProjectPhase = { id: string; number: number; title: string; summary: string; lessons: string[]; tasks: ProjectTask[] };
export const getProject = () => readYaml<{ id: string; title: string; company: string; simulationNote: string; scenario: string; samples: { file: string; system: string; description: string }[]; phases: ProjectPhase[] }>("project/project.yaml");
export const getPhaseBody = async (id: string) => (await readMarkdown(`project/${id}.md`)).content;

export const getPlayground = () => readYaml<PlaygroundData>("playground.yaml");
export type PlaygroundData = {
  apex: { id: string; title: string; level: string; lesson: string; brief: string; rules: string[]; starter: string; hints: string[] }[];
  sql: { id: string; title: string; level: string; lesson: string; prompt: string; starter: string; expected: string; orderMatters: boolean; hint: string }[];
  json: { id: string; title: string; level: string; lesson: string; brief: string; schema: import("./sims").JsonSchemaLite; starter: string }[];
  debugging: { id: string; title: string; symptom: string; question: string; options: string[]; answer: number; explanation: string }[];
  admin: AdminSim[];
};
export type AdminSim = {
  id: string; title: string; kind: "ordering" | "config" | "identity" | "subagents" | "permissions"; lesson: string; brief: string;
  items?: string[];
  rows?: { dataset: string; fields: string[]; answer: { category: string; key: string; dmo: string } }[];
  options?: unknown;
};

/** Resolve the questions for a quiz key. Answers stay server-side for grading. */
export async function getQuizQuestions(key: string): Promise<QuizQuestion[] | null> {
  const [kind, id] = key.split(":");
  if (kind === "lesson") return (await getLesson(id))?.quiz ?? null;
  if (kind === "cert") {
    const c = (await getCerts()).certifications.find((x) => x.id === id);
    return c ? c.practice.map((p) => ({ q: p.q, options: p.options, answer: p.answer, explanation: p.explanation })) : null;
  }
  if (kind === "debug") {
    return (await getPlayground()).debugging.map((d) => ({ q: d.question, options: d.options, answer: d.answer, explanation: d.explanation }));
  }
  return null;
}
