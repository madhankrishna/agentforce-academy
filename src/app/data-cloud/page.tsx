import { PartPage } from "@/components/part-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Data 360 (Data Cloud) curriculum" };
export default function Page() {
  return <PartPage part="A" intro={<p>Connect, harmonize, unify, analyze and act on customer data. Salesforce renamed Data Cloud to <strong>Data 360</strong> in October 2025 — this curriculum uses the current name and calls out the old one where you'll still see it.</p>} />;
}
