import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 font-semibold"><Logo size={28} /> Agentforce &amp; Data Cloud Academy</div>
          <p className="mt-3 max-w-md text-sm muted">
            From Salesforce fundamentals to intelligent AI-powered customer experiences. An independent learning platform —
            not affiliated with or endorsed by Salesforce. Salesforce, Agentforce, Data 360 and Data Cloud are trademarks of Salesforce, Inc.
          </p>
          <p className="mt-3 text-xs muted">Content verified against official Salesforce sources on the date shown in each lesson. Exercises marked <em>Simulated</em> run in this academy, not in a Salesforce org.</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Learn</h2>
          <ul className="mt-3 space-y-2 text-sm muted">
            <li><Link href="/paths">Learning paths</Link></li>
            <li><Link href="/data-cloud">Data 360 curriculum</Link></li>
            <li><Link href="/agentforce">Agentforce curriculum</Link></li>
            <li><Link href="/project">Retail assistant project</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Practice &amp; career</h2>
          <ul className="mt-3 space-y-2 text-sm muted">
            <li><Link href="/playground/developer">Developer playground</Link></li>
            <li><Link href="/playground/admin">Admin playground</Link></li>
            <li><Link href="/interview">Interview preparation</Link></li>
            <li><Link href="/certifications">Certification prep</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
