import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-3xl font-bold">This page isn't in the curriculum</h1>
      <p className="mt-3 muted">Try search (⌘K) or head back to the learning paths.</p>
      <Link href="/paths" className="btn-primary mt-6">Learning paths</Link>
    </div>
  );
}
