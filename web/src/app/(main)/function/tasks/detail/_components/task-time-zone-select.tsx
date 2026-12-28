"use client";

import { useId, useMemo } from "react";

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { t } from "@/i18n";

export function TaskTimeZoneSelect({ value, onChange }: { value: string; onChange: (zone: string) => void }) {
  const id = useId();
  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zones = useMemo(() => {
    const known = Intl.supportedValuesOf?.("timeZone") ?? [browserZone];
    return [...new Set(["UTC", ...known, "Asia/Bangkok", ...(value ? [value] : [])])].sort();
  }, [browserZone, value]);

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {t("Time zone")}
      </label>
      <NativeSelect
        id={id}
        size="sm"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-64 max-w-full"
      >
        <NativeSelectOption value="">{t("Browser time zone ({zone})", { zone: browserZone })}</NativeSelectOption>
        {zones.map((zone) => (
          <NativeSelectOption key={zone} value={zone}>
            {zone}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}
