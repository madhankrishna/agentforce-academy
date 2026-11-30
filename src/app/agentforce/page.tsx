import { PartPage } from "@/components/part-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Agentforce curriculum" };
export default function Page() {
  return <PartPage part="B" intro={<p>From generative-AI fundamentals to production multi-agent systems: subagents (formerly topics), instructions, actions, Prompt Builder, Flow and Apex, Data 360 grounding, security and governance.</p>} />;
}
