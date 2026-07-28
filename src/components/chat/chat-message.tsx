"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { CitationCard } from "./citation-card";
import { FreshnessBanner } from "./freshness-banner";
import type { SourceCitation } from "@/lib/api-types";

interface ChatMessageProps {
  type: "question" | "answer";
  content: string;
  sources?: SourceCitation[];
  staleWarning?: string | null;
  isLoading?: boolean;
  onNavigateToDocument?: (documentId: string) => void;
}

export function ChatMessage({
  type,
  content,
  sources,
  staleWarning,
  isLoading,
  onNavigateToDocument,
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false);

  if (type === "question") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex justify-end"
      >
        <div
          className={cn(
            "max-w-[80%] rounded-2xl rounded-br-md px-4 py-2.5",
            "bg-primary text-primary-foreground",
            "text-sm leading-relaxed"
          )}
        >
          {content}
        </div>
      </motion.div>
    );
  }

  // Answer type
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex justify-start"
      >
        <div className="max-w-[85%] space-y-3">
          <div className="flex items-center gap-1.5">
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:0ms]" />
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:150ms]" />
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:300ms]" />
            <span className="ml-1 inline-block w-[2px] h-4 bg-foreground/60 animate-pulse" />
          </div>
          <Skeleton className="h-4 w-[260px]" />
          <Skeleton className="h-4 w-[200px]" />
          <Skeleton className="h-4 w-[230px]" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex justify-start"
    >
      <div className="max-w-[85%] space-y-3">
        {/* Stale warning banner */}
        {staleWarning && <FreshnessBanner warning={staleWarning} />}

        {/* Markdown content with copy button */}
        <div className="group relative">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(content);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
            aria-label="Copy answer"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          </button>
        </div>

        {/* Source citations */}
        {sources && sources.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {sources.map((source) => (
              <CitationCard
                key={source.document_id}
                source={source}
                onNavigate={
                  onNavigateToDocument ??
                  ((id) => {
                    window.location.href = `/regulations/${id}`;
                  })
                }
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
