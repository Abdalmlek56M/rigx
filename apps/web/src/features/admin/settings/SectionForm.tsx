"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { isConflict } from "@/lib/api/conflict";
import { FormMessage } from "../kit/PageHeader";
import { StickySaveBar } from "../kit/StickySaveBar";
import { useToast } from "../kit/Toast";
import { useSubmit } from "../kit/use-submit";
import type { SettingsView } from "./settings-rules";

/** The screen's way of knowing that the open section has unsaved edits (it guards the section list and the links with it). */
export const DirtyReportContext = createContext<(dirty: boolean) => void>(() => undefined);

/** The open section's icon, drawn by the screen (the side list shows the same one), for the head band of the form. */
export const SectionIconContext = createContext<ReactNode>(null);

interface SectionFormProps {
  title: string;
  hint: string;
  onSubmit: () => void;
  /** Whether the fields differ from what is saved; the floating save bar shows while they do. */
  dirty: boolean;
  /** Puts the fields back to what is saved. */
  onReset: () => void;
  busy: boolean;
  error: string | null;
  dialog?: ReactNode;
  children: ReactNode;
}

/**
 * The shared frame of every settings section: a head band (the section's icon, title and hint) across the panel, the fields, the
 * server message and the floating save bar.
 */
export function SectionForm({ title, hint, onSubmit, dirty, onReset, busy, error, dialog, children }: SectionFormProps) {
  const report = useContext(DirtyReportContext);
  const icon = useContext(SectionIconContext);
  useEffect(() => {
    report(dirty);
    return () => report(false);
  }, [dirty, report]);

  return (
    <form
      className="flex min-w-0 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="-mx-5 -mt-5 flex items-start gap-3 rounded-t-card border-b border-line bg-sunken/60 px-5 py-4 md:-mx-6 md:-mt-6 md:px-6">
        {icon ? (
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-orange-soft text-orange-text">{icon}</span>
        ) : null}
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="m-0 type-section-title">{title}</h2>
          <p className="m-0 text-sm text-ink-muted">{hint}</p>
        </div>
      </div>
      {children}
      <FormMessage message={error} />
      <StickySaveBar dirty={dirty} busy={busy} onReset={onReset} />
      {dialog}
    </form>
  );
}

/**
 * A section's save: the API returns the whole settings view (with the next rowVersion), so it replaces what the screen holds.
 * A 409 means another user saved first: show the server message and reload every form.
 */
export function useSectionSave(rowVersion: number, onSaved: (view: SettingsView) => void, onStale: () => void) {
  const submit = useSubmit();
  const toast = useToast();
  const t = useTranslations("admin.settings");

  async function save(action: (rowVersion: number) => Promise<SettingsView>) {
    await submit.run(async () => {
      try {
        onSaved(await action(rowVersion));
      } catch (error) {
        if (isConflict(error)) {
          toast(error instanceof Error ? error.message : t("conflict"), "error");
          onStale();
        }
        throw error;
      }
    }, t("saved"));
  }

  return { submit, save };
}
