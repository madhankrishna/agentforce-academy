import { PartPage } from "@/components/part-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Integration & enterprise architecture" };
export default function Page() {
  return <PartPage part="C" intro={<p>Bring Agentforce, Data 360 and CRM together end to end — external integrations, event-driven patterns, DevOps and production readiness.</p>} />;
}
