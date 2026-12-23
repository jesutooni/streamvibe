"use client";

import { Check, Settings } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import type { ReactNode } from "react";
import type { QualityLevel } from "@/lib/playback/use-hls";
import { PlayerButton } from "./player-button";

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

function Group({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  options: { value: number; label: ReactNode }[];
}) {
  return (
    <DropdownMenu.RadioGroup value={String(value)} onValueChange={(next) => onChange(Number(next))}>
      <DropdownMenu.Label className="px-3 pt-3 pb-1 text-xs font-medium text-grey-60">{label}</DropdownMenu.Label>
      {options.map((option) => (
        <DropdownMenu.RadioItem
          key={option.value}
          value={String(option.value)}
          className="flex min-h-11 cursor-pointer items-center justify-between gap-6 rounded-control px-3 text-sm outline-none data-highlighted:bg-black-15 md:min-h-9"
        >
          {option.label}
          <DropdownMenu.ItemIndicator>
            <Check className="size-4 text-red-60" aria-hidden />
          </DropdownMenu.ItemIndicator>
        </DropdownMenu.RadioItem>
      ))}
    </DropdownMenu.RadioGroup>
  );
}

interface SettingsMenuProps {
  /** Must be inside the fullscreen element, or the menu can't be seen there. */
  container: HTMLElement | null;
  onOpenChange: (open: boolean) => void;
  levels: QualityLevel[];
  level: number;
  playingHeight: number | null;
  onLevel: (index: number) => void;
  rate: number;
  onRate: (rate: number) => void;
  subtitles: string[];
  subtitle: number;
  onSubtitle: (index: number) => void;
}

export function SettingsMenu({ container, onOpenChange, ...settings }: SettingsMenuProps) {
  const { levels, level, playingHeight, onLevel, rate, onRate, subtitles, subtitle, onSubtitle } = settings;
  const auto = level === -1 && playingHeight ? `Auto (${playingHeight}p)` : "Auto";

  return (
    <DropdownMenu.Root modal={false} onOpenChange={onOpenChange}>
      <DropdownMenu.Trigger asChild>
        <PlayerButton label="Settings">
          <Settings strokeWidth={1.75} aria-hidden />
        </PlayerButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal container={container}>
        <DropdownMenu.Content
          side="top"
          align="end"
          sideOffset={8}
          collisionPadding={8}
          className="animate-overlay z-20 max-h-[min(420px,var(--radix-dropdown-menu-content-available-height))] min-w-52 overflow-y-auto rounded-panel border border-black-20 bg-black-08 p-1.5"
        >
          {levels.length > 1 && (
            <Group
              label="Quality"
              value={level}
              onChange={onLevel}
              options={[{ value: -1, label: auto }, ...levels.map(({ index, label }) => ({ value: index, label }))]}
            />
          )}
          {subtitles.length > 0 && (
            <Group
              label="Subtitles"
              value={subtitle}
              onChange={onSubtitle}
              options={[{ value: -1, label: "Off" }, ...subtitles.map((label, index) => ({ value: index, label }))]}
            />
          )}
          <Group
            label="Speed"
            value={rate}
            onChange={onRate}
            options={RATES.map((value) => ({ value, label: value === 1 ? "Normal" : `${value}x` }))}
          />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
