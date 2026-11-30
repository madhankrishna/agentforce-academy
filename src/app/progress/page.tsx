import { fullLessonSequence } from "@/lib/content";
import { getProject } from "@/lib/data";
import { PageHeader, Container } from "@/components/ui";
import { ProgressDashboard } from "./progress-dashboard";

export const metadata = { title: "My learning progress" };

export default async function ProgressPage() {
  const seq = (await fullLessonSequence()).map((l) => ({ slug: l.slug, title: l.title, level: l.level }));
  const project = await getProject();
  const tasks = project.phases.flatMap((p) => p.tasks.filter((t) => t.mode !== "org").map((t) => t.id));
  return (
    <div>
      <PageHeader eyebrow="My learning progress" title="Your progress dashboard">
        Everything here is stored only in this browser. No account, no tracking — nothing is sent to a server. Use <strong>Export</strong> to keep a backup or move your progress to another device.
      </PageHeader>
      <Container className="py-10"><ProgressDashboard sequence={seq} projectTasks={tasks} /></Container>
    </div>
  );
}
