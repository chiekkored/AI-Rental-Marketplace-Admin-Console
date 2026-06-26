import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

type MarkdownContentProps = {
  className?: string;
  headingIds?: string[];
  markdown: string;
};

export function MarkdownContent({ className, headingIds, markdown }: MarkdownContentProps) {
  let headingIndex = 0;

  return (
    <div className={cn("space-y-5 text-base leading-7 text-muted-foreground", className)}>
      <ReactMarkdown
        components={{
          a: ({ children, ...props }) => (
            <a className="font-medium text-primary underline underline-offset-4" {...props}>
              {children}
            </a>
          ),
          h1: ({ children }) => (
            <h1 className="text-4xl font-semibold leading-tight tracking-normal text-foreground sm:text-5xl">
              {children}
            </h1>
          ),
          h2: ({ children }) => {
            const id = headingIds?.[headingIndex];
            headingIndex += 1;

            return (
              <h2 className="scroll-mt-8 pt-4 text-2xl font-semibold tracking-normal text-foreground" id={id}>
                {children}
              </h2>
            );
          },
          h3: ({ children }) => <h3 className="pt-2 text-xl font-semibold tracking-normal text-foreground">{children}</h3>,
          li: ({ children }) => (
            <li className="pl-1">
              <span className="mr-2 text-primary">-</span>
              {children}
            </li>
          ),
          ol: ({ children }) => <ol className="space-y-3">{children}</ol>,
          p: ({ children }) => <p>{children}</p>,
          strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
          ul: ({ children }) => <ul className="space-y-3">{children}</ul>,
        }}
        remarkPlugins={[remarkGfm]}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
