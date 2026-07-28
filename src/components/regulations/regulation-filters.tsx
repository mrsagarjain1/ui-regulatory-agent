"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import type { Category } from "@/lib/api-types";

// --- Types ---

export interface RegulationFilters {
  q?: string;
  category?: Category;
  year?: number;
  month?: number;
  department?: string;
}

export interface RegulationFiltersProps {
  filters: RegulationFilters;
  onFiltersChange: (filters: RegulationFilters) => void;
  hasSearchQuery: boolean;
  sortBy: "date" | "relevance";
  onSortChange: (sort: "date" | "relevance") => void;
}

// --- Constants ---

const DEBOUNCE_MS = 300;

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "Circular", label: "Circular" },
  { value: "Notification", label: "Notification" },
  { value: "Guideline", label: "Guideline" },
  { value: "Master_Circular", label: "Master Circular" },
  { value: "Exposure_Draft", label: "Exposure Draft" },
  { value: "Order", label: "Order" },
  { value: "Act", label: "Act" },
  { value: "Rule", label: "Rule" },
  { value: "Regulation", label: "Regulation" },
  { value: "Notice", label: "Notice" },
  { value: "AML_CFT", label: "AML/CFT" },
];

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

// Generate recent years (current year down to 2000)
function getYearOptions(): number[] {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear; y >= 2000; y--) {
    years.push(y);
  }
  return years;
}

function FilterPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
      {label}
      <button onClick={onRemove} className="ml-0.5 hover:text-primary/70" aria-label={`Remove filter: ${label}`}>
        ×
      </button>
    </span>
  );
}

// --- Component ---

export function RegulationFiltersBar({
  filters,
  onFiltersChange,
  hasSearchQuery,
  sortBy,
  onSortChange,
}: RegulationFiltersProps) {
  // Local state for debounced inputs
  const [searchValue, setSearchValue] = React.useState(filters.q ?? "");
  const [departmentValue, setDepartmentValue] = React.useState(
    filters.department ?? ""
  );

  const hasActiveFilters = Boolean(filters.q || filters.category || filters.year || filters.month || filters.department);

  // Refs for debounce timers
  const searchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const departmentTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // Sync local state when parent filters change externally
  React.useEffect(() => {
    setSearchValue(filters.q ?? "");
  }, [filters.q]);

  React.useEffect(() => {
    setDepartmentValue(filters.department ?? "");
  }, [filters.department]);

  // Debounced search handler
  React.useEffect(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = setTimeout(() => {
      const trimmed = searchValue.trim();
      const currentQ = filters.q ?? "";
      if (trimmed !== currentQ) {
        onFiltersChange({
          ...filters,
          q: trimmed || undefined,
        });
      }
    }, DEBOUNCE_MS);

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, [searchValue]);

  // Debounced department handler
  React.useEffect(() => {
    if (departmentTimerRef.current) {
      clearTimeout(departmentTimerRef.current);
    }

    departmentTimerRef.current = setTimeout(() => {
      const trimmed = departmentValue.trim();
      const currentDept = filters.department ?? "";
      if (trimmed !== currentDept) {
        onFiltersChange({
          ...filters,
          department: trimmed || undefined,
        });
      }
    }, DEBOUNCE_MS);

    return () => {
      if (departmentTimerRef.current) {
        clearTimeout(departmentTimerRef.current);
      }
    };
  }, [departmentValue]);

  // Immediate filter handlers
  function handleCategoryChange(value: string | null) {
    onFiltersChange({
      ...filters,
      category: (value as Category) || undefined,
    });
  }

  function handleYearChange(value: string | null) {
    onFiltersChange({
      ...filters,
      year: value ? Number(value) : undefined,
    });
  }

  function handleMonthChange(value: string | null) {
    onFiltersChange({
      ...filters,
      month: value ? Number(value) : undefined,
    });
  }

  const yearOptions = React.useMemo(() => getYearOptions(), []);

  return (
    <div className="space-y-0">
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" role="search" aria-label="Filter regulations">
      {/* Search Input */}
      <InputGroup className="w-full sm:w-64">
        <InputGroupAddon align="inline-start">
          <Search className="size-4 text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="Search regulations..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          aria-label="Search regulations"
        />
      </InputGroup>

      {/* Category Select */}
      <Select
        value={filters.category ?? null}
        onValueChange={handleCategoryChange}
      >
        <SelectTrigger className="w-full sm:w-40" aria-label="Filter by category">
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={null}>All Categories</SelectItem>
          {CATEGORIES.map((cat) => (
            <SelectItem key={cat.value} value={cat.value}>
              {cat.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Year Select */}
      <Select
        value={filters.year != null ? String(filters.year) : null}
        onValueChange={handleYearChange}
      >
        <SelectTrigger className="w-full sm:w-28" aria-label="Filter by year">
          <SelectValue placeholder="All Years" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={null}>All Years</SelectItem>
          {yearOptions.map((year) => (
            <SelectItem key={year} value={String(year)}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Month Select */}
      <Select
        value={filters.month != null ? String(filters.month) : null}
        onValueChange={handleMonthChange}
      >
        <SelectTrigger className="w-full sm:w-36" aria-label="Filter by month">
          <SelectValue placeholder="All Months" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={null}>All Months</SelectItem>
          {MONTHS.map((m) => (
            <SelectItem key={m.value} value={String(m.value)}>
              {m.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Department Input */}
      <Input
        placeholder="Department"
        value={departmentValue}
        onChange={(e) => setDepartmentValue(e.target.value)}
        className="w-full sm:w-40"
        aria-label="Filter by department"
      />

      {/* Sort Toggle - only visible when search query is present */}
      {hasSearchQuery && (
        <div className="flex items-center gap-1 rounded-lg border border-input p-0.5">
          <button
            type="button"
            onClick={() => onSortChange("date")}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              sortBy === "date"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-label="Sort by date"
            aria-pressed={sortBy === "date"}
          >
            Date
          </button>
          <button
            type="button"
            onClick={() => onSortChange("relevance")}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              sortBy === "relevance"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-label="Sort by relevance"
            aria-pressed={sortBy === "relevance"}
          >
            Relevance
          </button>
        </div>
      )}
    </div>

      {/* Active filter pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mt-2">
          {filters.q && (
            <FilterPill label={`Search: ${filters.q}`} onRemove={() => { setSearchValue(""); onFiltersChange({ ...filters, q: undefined }); }} />
          )}
          {filters.category && (
            <FilterPill label={filters.category.replace("_", " ")} onRemove={() => onFiltersChange({ ...filters, category: undefined })} />
          )}
          {filters.year && (
            <FilterPill label={`Year: ${filters.year}`} onRemove={() => onFiltersChange({ ...filters, year: undefined })} />
          )}
          {filters.month && (
            <FilterPill label={MONTHS.find(m => m.value === filters.month)?.label ?? `Month: ${filters.month}`} onRemove={() => onFiltersChange({ ...filters, month: undefined })} />
          )}
          {filters.department && (
            <FilterPill label={`Dept: ${filters.department}`} onRemove={() => { setDepartmentValue(""); onFiltersChange({ ...filters, department: undefined }); }} />
          )}
        </div>
      )}
    </div>
  );
}
