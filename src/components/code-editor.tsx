"use client";
import CodeMirror from "@uiw/react-codemirror";
import { java } from "@codemirror/lang-java";
import { sql } from "@codemirror/lang-sql";
import { json } from "@codemirror/lang-json";
import { useTheme } from "next-themes";

export function CodeEditor({ value, onChange, language, height = "300px" }: { value: string; onChange: (v: string) => void; language: "apex" | "sql" | "json"; height?: string }) {
  const { resolvedTheme } = useTheme();
  const ext = language === "sql" ? [sql()] : language === "json" ? [json()] : [java()];
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] text-[13px]">
      <CodeMirror value={value} height={height} extensions={ext} theme={resolvedTheme === "dark" ? "dark" : "light"} onChange={onChange}
        basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true, autocompletion: true }} aria-label={`${language} code editor`} />
    </div>
  );
}
