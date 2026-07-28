"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSubmit: (question: string) => void;
  isLoading: boolean;
  maxLength?: number;
}

export function ChatInput({
  onSubmit,
  isLoading,
  maxLength = 1000,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus on mount
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const trimmedValue = value.trim();
  const isSubmitDisabled = isLoading || trimmedValue.length === 0;
  const charCount = value.length;

  const handleSubmit = useCallback(() => {
    if (isSubmitDisabled) return;
    onSubmit(trimmedValue);
    setValue("");
  }, [isSubmitDisabled, onSubmit, trimmedValue]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      setValue(newValue);
    }
  };

  return (
    <div className="w-full">
      <div
        className={cn(
          "relative flex items-end gap-2 rounded-xl border border-border bg-background p-3 shadow-sm transition-all",
          "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30",
          isLoading && "opacity-70"
        )}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="Ask about regulations..."
          maxLength={maxLength}
          rows={1}
          aria-label="Chat question input"
          aria-describedby="char-counter"
          className={cn(
            "flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground",
            "min-h-[40px] max-h-[160px] py-2 leading-relaxed",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "field-sizing-content"
          )}
        />

        <Button
          variant="default"
          size="icon"
          onClick={handleSubmit}
          disabled={isSubmitDisabled}
          aria-label="Send message"
          className={cn(
            "shrink-0 rounded-lg transition-all",
            !isSubmitDisabled && "hover:scale-105 active:scale-95"
          )}
        >
          {isLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
        </Button>
      </div>

      {/* Character counter */}
      <div className="mt-1.5 flex justify-end px-1">
        <span
          id="char-counter"
          className={cn(
            "text-xs tabular-nums transition-colors",
            charCount > maxLength * 0.9
              ? charCount >= maxLength
                ? "text-red-500 font-medium"
                : "text-amber-500"
              : "text-muted-foreground"
          )}
        >
          {charCount} / {maxLength}
        </span>
      </div>
      <p className="text-[10px] text-muted-foreground/50 mt-0.5 px-1">
        Press Enter to send, Shift+Enter for new line
      </p>
    </div>
  );
}
