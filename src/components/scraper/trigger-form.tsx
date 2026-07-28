"use client";

import { useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  scraperTriggerSchema,
  type ScraperTriggerInput,
} from "@/lib/validators/schemas";
import { useTriggerScrape, useReprocessFailed } from "@/lib/hooks/use-scraper";
import { ApiClientError } from "@/lib/api-client";
import type { Category } from "@/lib/api-types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";

const CATEGORY_VALUES: Category[] = [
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
];

const MONTHS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: new Date(2000, i).toLocaleString("default", { month: "long" }),
}));

export function ScraperTriggerForm() {
  const [showTriggerDialog, setShowTriggerDialog] = useState(false);
  const [showReprocessDialog, setShowReprocessDialog] = useState(false);
  const triggerFiredRef = useRef(false);

  const triggerScrape = useTriggerScrape();
  const reprocessFailed = useReprocessFailed();

  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
  } = useForm<ScraperTriggerInput>({
    resolver: zodResolver(scraperTriggerSchema),
    defaultValues: {
      year: undefined,
      month: undefined,
      category: undefined,
    },
  });

  function handleTriggerClick() {
    // Validate form before showing dialog
    handleSubmit(() => {
      triggerFiredRef.current = false;
      setShowTriggerDialog(true);
    })();
  }

  function handleConfirmTrigger() {
    if (triggerScrape.isPending || triggerFiredRef.current) return;
    triggerFiredRef.current = true;
    setShowTriggerDialog(false);
    
    const values = getValues();

    // Build request - only include defined fields
    const request: { year?: number; month?: number; category?: Category } = {};
    if (values.year !== undefined && values.year !== null) {
      request.year = values.year;
    }
    if (values.month !== undefined && values.month !== null) {
      request.month = values.month;
    }
    if (values.category !== undefined && values.category !== null) {
      request.category = values.category;
    }

    triggerScrape.mutate(
      Object.keys(request).length > 0 ? request : undefined,
      {
        onSuccess: (data) => {
          triggerFiredRef.current = false;
          toast.success(`Scrape job triggered: ${data.job_id}`);
        },
        onError: (error) => {
          triggerFiredRef.current = false;
          if (
            error instanceof ApiClientError &&
            error.errorCode === "SCRAPER_JOB_RUNNING"
          ) {
            toast.error("A scrape job is already running");
          } else {
            toast.error(
              error instanceof ApiClientError
                ? error.detail
                : "Failed to trigger scrape"
            );
          }
        },
      }
    );
  }

  function handleReprocessClick() {
    setShowReprocessDialog(true);
  }

  function handleConfirmReprocess() {
    if (reprocessFailed.isPending) return;
    setShowReprocessDialog(false);
    
    reprocessFailed.mutate(undefined, {
      onSuccess: (data) => {
        toast.success(
          `Reprocess queued: ${data.documents_queued} documents`
        );
      },
      onError: (error) => {
        toast.error(
          error instanceof ApiClientError
            ? error.detail
            : "Failed to reprocess failed documents"
        );
      },
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Trigger Scrape</CardTitle>
          <CardDescription>
            Start a new scraping job with optional filters
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              {/* Year input */}
              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  type="number"
                  placeholder="e.g. 2024"
                  min={2000}
                  max={2100}
                  {...register("year", {
                    setValueAs: (v: string) =>
                      v === "" ? undefined : Number(v),
                  })}
                  aria-invalid={!!errors.year}
                />
                {errors.year && (
                  <p className="text-xs text-destructive">
                    {errors.year.message}
                  </p>
                )}
              </div>

              {/* Month select */}
              <div className="space-y-2">
                <Label htmlFor="month">Month</Label>
                <Controller
                  name="month"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={
                        field.value != null ? String(field.value) : null
                      }
                      onValueChange={(val: string | null) => {
                        field.onChange(val === null ? undefined : Number(val));
                      }}
                    >
                      <SelectTrigger
                        id="month"
                        className="w-full"
                        aria-invalid={!!errors.month}
                      >
                        <SelectValue placeholder="All months" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>All months</SelectItem>
                        {MONTHS.map((month) => (
                          <SelectItem
                            key={month.value}
                            value={String(month.value)}
                          >
                            {month.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.month && (
                  <p className="text-xs text-destructive">
                    {errors.month.message}
                  </p>
                )}
              </div>

              {/* Category select */}
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ?? null}
                      onValueChange={(val: string | null) => {
                        field.onChange(val === null ? undefined : val);
                      }}
                    >
                      <SelectTrigger
                        id="category"
                        className="w-full"
                        aria-invalid={!!errors.category}
                      >
                        <SelectValue placeholder="All categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>All categories</SelectItem>
                        {CATEGORY_VALUES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category.replace(/_/g, " ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.category && (
                  <p className="text-xs text-destructive">
                    {errors.category.message}
                  </p>
                )}
              </div>
            </div>

            <Button
              type="button"
              onClick={handleTriggerClick}
              disabled={triggerScrape.isPending}
            >
              {triggerScrape.isPending ? "Triggering..." : "Trigger Scrape"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Reprocess Failed section */}
      <Card>
        <CardHeader>
          <CardTitle>Reprocess Failed</CardTitle>
          <CardDescription>
            Requeue all documents that previously failed processing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={handleReprocessClick}
            disabled={reprocessFailed.isPending}
          >
            {reprocessFailed.isPending
              ? "Reprocessing..."
              : "Reprocess Failed"}
          </Button>
        </CardContent>
      </Card>

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        open={showTriggerDialog}
        onOpenChange={setShowTriggerDialog}
        title="Trigger Scrape Job"
        description="Are you sure you want to trigger a scrape job?"
        onConfirm={handleConfirmTrigger}
        confirmLabel="Trigger"
      />

      <ConfirmationDialog
        open={showReprocessDialog}
        onOpenChange={setShowReprocessDialog}
        title="Reprocess Failed Documents"
        description="Reprocess all failed documents?"
        onConfirm={handleConfirmReprocess}
        confirmLabel="Reprocess"
      />
    </div>
  );
}
