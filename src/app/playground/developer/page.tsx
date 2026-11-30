import { getPlayground } from "@/lib/data";
import { PageHeader, Container } from "@/components/ui";
import { DevPlayground } from "./dev-playground";

export const dynamic = "force-dynamic";
export const metadata = { title: "Developer playground" };

export default async function Page() {
  const pg = await getPlayground();
  return (
    <div>
      <PageHeader eyebrow="Developer playground" title="Write, review and debug — with instant feedback">
        Apex code reviews checked by a static analyzer, a runnable SQL Lab on the Northwind dataset, Ingestion API payload validation and production debugging scenarios.
        <span className="mt-2 block text-xs">Code marked <strong>Executable</strong> is complete Salesforce code; <strong>Illustrative</strong> code shows the pattern but needs your org's names. The analyzer checks patterns — it doesn't compile Apex. The SQL Lab runs SQLite in your browser on simulated data; Data 360 SQL syntax and object names differ.</span>
      </PageHeader>
      <Container className="py-8"><DevPlayground pg={pg} /></Container>
    </div>
  );
}
