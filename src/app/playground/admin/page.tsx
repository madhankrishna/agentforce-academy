import { getPlayground } from "@/lib/data";
import { PageHeader, Container, SimBadge } from "@/components/ui";
import { AdminPlayground } from "./admin-playground";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin playground" };

export default async function Page() {
  const pg = await getPlayground();
  return (
    <div>
      <PageHeader eyebrow="Administrator playground" title="Practice configuration decisions — safely">
        Declarative exercises that mirror real setup screens: plan a rollout, configure data streams, design identity resolution, write subagents and lock down the agent user.
        <span className="mt-3 block"><SimBadge /></span>
      </PageHeader>
      <Container className="py-8"><AdminPlayground sims={pg.admin} /></Container>
    </div>
  );
}
