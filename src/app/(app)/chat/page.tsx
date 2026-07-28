"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MessageSquare, Sparkles } from "lucide-react";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessage } from "@/components/chat/chat-message";
import { useAgentQuery } from "@/lib/hooks/use-agent";
import { ApiClientError } from "@/lib/api-client";
import type { SourceCitation } from "@/lib/api-types";

interface ChatEntry {
  id: string;
  question: string;
  answer?: string;
  sources?: SourceCitation[];
  staleWarning?: string | null;
  isLoading?: boolean;
  error?: string;
}

const SUGGESTIONS = [
  "What are the cybersecurity guidelines?",
  "Explain the latest circular on motor insurance",
  "What are the health insurance regulations?",
];

export default function ChatPage() {
  const router = useRouter();
  const [conversation, setConversation] = useState<ChatEntry[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const agentQuery = useAgentQuery();

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  const handleNavigateToDocument = useCallback(
    (documentId: string) => {
      router.push(`/regulations/${documentId}`);
    },
    [router]
  );

  const handleSubmit = useCallback(
    (question: string) => {
      const entryId = crypto.randomUUID();

      // Add new entry with loading state
      setConversation((prev) => [
        ...prev,
        { id: entryId, question, isLoading: true },
      ]);

      // Submit query
      agentQuery.mutate(
        { question, top_k: 10 },
        {
          onSuccess: (data) => {
            setConversation((prev) =>
              prev.map((entry) =>
                entry.id === entryId
                  ? {
                      ...entry,
                      answer: data.answer,
                      sources: data.sources,
                      staleWarning: data.freshness.stale_warning,
                      isLoading: false,
                    }
                  : entry
              )
            );
          },
          onError: (error) => {
            let errorMessage = "Something went wrong. Please try again.";

            if (error instanceof ApiClientError) {
              if (error.errorCode === "LLM_TIMEOUT") {
                errorMessage =
                  "The AI took too long to respond. Please try asking your question again.";
              }
            }

            setConversation((prev) =>
              prev.map((entry) =>
                entry.id === entryId
                  ? { ...entry, isLoading: false, error: errorMessage }
                  : entry
              )
            );
          },
        }
      );
    },
    [agentQuery]
  );

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      handleSubmit(suggestion);
    },
    [handleSubmit]
  );

  const isLoading = conversation.some((entry) => entry.isLoading);

  return (
    <div className="flex h-full flex-col">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto" role="log" aria-label="Conversation history" aria-live="polite">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {conversation.length === 0 ? (
            /* Empty state */
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
              <div className="mb-6 relative">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="size-8 text-primary" />
                </div>
                <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center">
                  <Sparkles className="size-3 text-primary" />
                </div>
              </div>
              <h2 className="mb-2 text-xl font-semibold">
                Ask about Regulations
              </h2>
              <p className="mb-6 max-w-md text-sm text-muted-foreground">
                Get AI-powered answers about insurance regulations, circulars,
                and compliance requirements with source citations.
              </p>
              <motion.div
                className="flex flex-wrap items-center justify-center gap-2"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } },
                }}
              >
                {SUGGESTIONS.map((suggestion) => (
                  <motion.div
                    key={suggestion}
                    variants={{
                      hidden: { opacity: 0, y: 8 },
                      visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 20 } },
                    }}
                  >
                    <button
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Sparkles className="size-3" />
                      {suggestion}
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          ) : (
            /* Conversation history */
            <div className="space-y-6">
              {conversation.map((entry) => (
                <div key={entry.id} className="space-y-4">
                  {/* Question */}
                  <ChatMessage type="question" content={entry.question} />

                  {/* Answer / Loading / Error */}
                  {entry.isLoading && (
                    <ChatMessage
                      type="answer"
                      content=""
                      isLoading={true}
                    />
                  )}

                  {entry.error && (
                    <div className="flex justify-start">
                      <div className="max-w-[85%] rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                        {entry.error}
                      </div>
                    </div>
                  )}

                  {entry.answer && (
                    <>
                      <ChatMessage
                        type="answer"
                        content={entry.answer}
                        sources={entry.sources}
                        staleWarning={entry.staleWarning}
                        onNavigateToDocument={handleNavigateToDocument}
                      />

                      {/* No relevant regulations found */}
                      {entry.sources && entry.sources.length === 0 && (
                        <div className="flex justify-start">
                          <p className="max-w-[85%] text-sm text-muted-foreground italic">
                            No relevant regulations found
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Chat input fixed at bottom */}
      <div className="border-t border-border bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <ChatInput onSubmit={handleSubmit} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
