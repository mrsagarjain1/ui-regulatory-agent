"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Info, Palette, Globe, Server } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const themeOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || "Not configured";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your preferences and view system configuration.
        </p>
      </header>

      {/* Theme Selector */}
      <section aria-label="Theme settings">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="size-4" />
            Theme
          </CardTitle>
          <CardDescription>
            Choose how the application looks. Select a theme preference below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!mounted ? (
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-[72px] rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {themeOptions.map(({ value, label, icon: Icon }) => (
                <Button
                  key={value}
                  variant={theme === value ? "default" : "outline"}
                  className={cn(
                    "flex flex-col items-center gap-2 h-auto py-4",
                    theme === value && "ring-2 ring-primary/30"
                  )}
                  onClick={() => setTheme(value)}
                  aria-pressed={theme === value}
                  aria-label={`Set theme to ${label}`}
                >
                  <Icon className="size-5" />
                  <span className="text-xs font-medium">{label}</span>
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      </section>

      {/* API Configuration */}
      <section aria-label="API configuration">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="size-4" />
            API Configuration
          </CardTitle>
          <CardDescription>
            Backend connection settings for the platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="api-base-url">API Base URL</Label>
            <Input
              id="api-base-url"
              value={apiBaseUrl}
              disabled
              readOnly
              aria-describedby="api-url-help"
            />
            <p
              id="api-url-help"
              className="flex items-start gap-1.5 text-xs text-muted-foreground"
            >
              <Info className="size-3 mt-0.5 shrink-0" />
              This is configured in the environment and cannot be changed from
              the UI.
            </p>
          </div>
        </CardContent>
      </Card>
      </section>

      {/* About */}
      <section aria-label="About">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="size-4" />
            About
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <p className="text-sm font-medium">Compliance Intelligence</p>
            <p className="text-xs text-muted-foreground">Version 1.0.0</p>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            An AI-powered compliance intelligence platform. Browse regulations, ask
            questions in natural language, compare documents, and manage data
            scraping, all in one place.
          </p>
        </CardContent>
      </Card>
      </section>
    </div>
  );
}
