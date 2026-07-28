"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getRegulations } from "@/lib/api-client";
import type { RegulationSummary } from "@/lib/api-types";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface DocumentComboboxProps {
  label: string;
  value: string | null;
  onChange: (documentId: string | null, title: string | null) => void;
  excludeId?: string;
}

export function DocumentCombobox({
  label,
  value,
  onChange,
  excludeId,
}: DocumentComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [results, setResults] = React.useState<RegulationSummary[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedTitle, setSelectedTitle] = React.useState<string | null>(null);

  // Debounced search effect
  React.useEffect(() => {
    if (!searchTerm.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const response = await getRegulations({
          q: searchTerm,
          page_size: 10,
        });
        setResults(response.data);
      } catch {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm]);

  // Filter out excluded document
  const filteredResults = excludeId
    ? results.filter((r) => r.document_id !== excludeId)
    : results;

  const handleSelect = (regulation: RegulationSummary) => {
    onChange(regulation.document_id, regulation.title_english);
    setSelectedTitle(regulation.title_english);
    setOpen(false);
    setSearchTerm("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null, null);
    setSelectedTitle(null);
    setSearchTerm("");
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-muted-foreground">
        {label}
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              aria-label={`Select document for ${label}`}
              className="w-full justify-between h-10 px-3 font-normal"
            />
          }
        >
          <span className="truncate text-left flex-1">
            {value && selectedTitle ? (
              <span className="text-foreground">{selectedTitle}</span>
            ) : (
              <span className="text-muted-foreground">
                Search documents...
              </span>
            )}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {value && (
              <span
                role="button"
                tabIndex={0}
                aria-label="Clear selection"
                onClick={handleClear}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleClear(e as unknown as React.MouseEvent);
                  }
                }}
                className="rounded-sm p-0.5 hover:bg-muted transition-colors"
              >
                <X className="size-3.5 text-muted-foreground" />
              </span>
            )}
            <ChevronsUpDown className="size-4 text-muted-foreground opacity-50" />
          </div>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[var(--anchor-width)] p-0"
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Type to search regulations..."
              value={searchTerm}
              onValueChange={setSearchTerm}
            />
            <CommandList>
              {isLoading && (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                  <span className="ml-2 text-sm text-muted-foreground">
                    Searching...
                  </span>
                </div>
              )}
              {!isLoading && searchTerm.trim() && filteredResults.length === 0 && (
                <CommandEmpty>No documents found.</CommandEmpty>
              )}
              {!isLoading && !searchTerm.trim() && (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  Start typing to search regulations
                </div>
              )}
              {!isLoading && filteredResults.length > 0 && (
                <CommandGroup>
                  {filteredResults.map((regulation) => (
                    <CommandItem
                      key={regulation.document_id}
                      value={regulation.document_id}
                      onSelect={() => handleSelect(regulation)}
                      data-checked={value === regulation.document_id}
                    >
                      <div className="flex flex-col gap-1 min-w-0 flex-1">
                        <span className="truncate text-sm">
                          {regulation.title_english}
                        </span>
                        <Badge variant="secondary" className="w-fit text-[10px]">
                          {regulation.category.replace("_", " ")}
                        </Badge>
                      </div>
                      <Check
                        className={cn(
                          "size-4 shrink-0",
                          value === regulation.document_id
                            ? "opacity-100"
                            : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
