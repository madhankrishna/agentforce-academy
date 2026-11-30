import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { visit } from "unist-util-visit";
import type { Root, Code } from "mdast";
import { CodeBlock } from "./code-block";
import { Mermaid } from "./mermaid";

/** Copy fenced-code meta (e.g. title="…" label=executable) and raw text onto the element. */
function remarkCodeMeta() {
  return (tree: Root) => {
    visit(tree, "code", (node: Code) => {
      node.data = node.data ?? {};
      node.data.hProperties = { ...(node.data.hProperties ?? {}), "data-meta": node.meta ?? "", "data-raw": node.value, "data-lang": node.lang ?? "" };
    });
  };
}

function parseMeta(meta: string) {
  const title = /title="([^"]+)"/.exec(meta)?.[1];
  const label = /label=(\w+)/.exec(meta)?.[1] as "executable" | "illustrative" | undefined;
  return { title, label };
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-academy">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkCodeMeta]}
        rehypePlugins={[[rehypeHighlight, { aliases: { java: ["apex", "cls"], bash: ["sh"], plaintext: ["text"] } }]]}
        components={{
          pre: ({ children }) => <>{children}</>,
          h2: ({ children }) => <h3>{children}</h3>,
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
          },
          code: (props) => {
            const p = props as unknown as { className?: string; children: React.ReactNode; "data-raw"?: string; "data-meta"?: string; "data-lang"?: string };
            if (p["data-raw"] === undefined) return <code className={p.className}>{p.children}</code>;
            if (p["data-lang"] === "mermaid") return <Mermaid chart={p["data-raw"]} />;
            const { title, label } = parseMeta(p["data-meta"] ?? "");
            return <CodeBlock raw={p["data-raw"]} lang={p["data-lang"] ?? ""} title={title} label={label}><code className={p.className}>{p.children}</code></CodeBlock>;
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
