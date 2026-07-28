import { z } from "zod";

// Category enum values matching api-types.ts
const categoryValues = [
  "Circular",
  "Notification",
  "Guideline",
  "Master_Circular",
  "Exposure_Draft",
  "Order",
  "Act",
  "Rule",
  "Regulation",
  "Notice",
  "AML_CFT",
] as const;

// --- Agent Query Schema ---
// Validates the AI chat question input (max 1000 chars, no whitespace-only)

export const agentQuerySchema = z.object({
  question: z
    .string()
    .min(1, "Question cannot be empty")
    .max(1000, "Question must be 1000 characters or fewer")
    .refine((val) => val.trim().length > 0, "Question cannot be empty"),
});

export type AgentQueryInput = z.infer<typeof agentQuerySchema>;

// --- Scraper Trigger Schema ---
// Validates the scraper trigger form with optional year, month, category

export const scraperTriggerSchema = z.object({
  year: z
    .number()
    .int("Year must be an integer")
    .min(2000, "Year must be 2000 or later")
    .max(2100, "Year must be 2100 or earlier")
    .positive("Year must be a positive number")
    .optional(),
  month: z
    .number()
    .int("Month must be an integer")
    .min(1, "Month must be between 1 and 12")
    .max(12, "Month must be between 1 and 12")
    .optional(),
  category: z.enum(categoryValues).optional(),
});

export type ScraperTriggerInput = z.infer<typeof scraperTriggerSchema>;

// --- Regulation Filters Schema ---
// Validates the regulation explorer filters including search, pagination, sorting

export const regulationFiltersSchema = z.object({
  q: z.string().optional(),
  category: z.enum(categoryValues).optional(),
  year: z.number().optional(),
  month: z
    .number()
    .int("Month must be an integer")
    .min(1, "Month must be between 1 and 12")
    .max(12, "Month must be between 1 and 12")
    .optional(),
  department: z.string().optional(),
  sort_by: z.enum(["date", "relevance"]).optional(),
  page: z.number().int().positive().default(1).optional(),
  page_size: z
    .number()
    .int()
    .min(1, "Page size must be at least 1")
    .max(100, "Page size must be at most 100")
    .default(20)
    .optional(),
});

export type RegulationFiltersInput = z.infer<typeof regulationFiltersSchema>;
