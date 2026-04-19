"use client"

import * as React from "react"
import { ChevronDown, Check, Shield, Zap, Ban } from "lucide-react"
import { Preference } from "@/lib/types"
import { cn } from "@/lib/utils"
import { updatePreference } from "@/lib/api"

interface CategoryRowProps {
  preference: Preference
  todayCount: number
}

const modeLabels: Record<string, { label: string, icon: any }> = {
  handle_sms: { label: "Handle + SMS", icon: Zap },
  ring_through: { label: "Ring Through", icon: Shield },
  block: { label: "Hard Block", icon: Ban },
}

const categoryIcons: Record<string, string> = {
  delivery: "🚚",
  work: "💼",
  family: "👨‍👩‍👧",
  financial: "🏦",
  sales: "📢",
  unknown: "❓",
}

export function CategoryRow({ preference, todayCount }: CategoryRowProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [currentMode, setCurrentMode] = React.useState(preference.routed_mode)
  
  const dropdownRef = React.useRef<HTMLDivElement>(null)

  return (
    <div className="group flex items-center justify-between py-3 transition-colors border-b border-border-subtle/50 last:border-0">
      <div className="flex items-center gap-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background border border-border-subtle shadow-sm group-hover:bg-surface-elevated transition-colors">
          <span className="text-lg">{categoryIcons[preference.category]}</span>
        </div>
        <div className="space-y-0.5">
          <h4 className="text-base font-semibold text-foreground capitalize tracking-tight">{preference.category}</h4>
          <p className="text-sm font-medium text-secondary-text/70 tabular">
            {todayCount} screening today
          </p>
        </div>
      </div>

      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex w-44 items-center justify-between rounded-lg border border-border-subtle bg-background px-4 py-2 text-sm font-bold transition-all hover:border-primary/40 hover:bg-surface-elevated",
            isOpen && "ring-2 ring-primary/20 border-primary/60"
          )}
        >
          <span className="flex items-center gap-2 text-foreground font-bold">
            {React.createElement(modeLabels[currentMode].icon, { size: 14, strokeWidth: 3, className: "text-primary" })}
            {modeLabels[currentMode].label}
          </span>
          <ChevronDown size={14} className={cn("text-secondary-text/40 transition-transform duration-300", isOpen && "rotate-180")} />
        </button>

        {isOpen && (
          <div className="absolute right-0 z-50 mt-1 w-48 overflow-hidden rounded-lg border border-border-subtle bg-surface-elevated shadow-xl animate-in fade-in zoom-in-95 duration-200">
            {(Object.keys(modeLabels) as Preference['routed_mode'][]).map((mode) => (
              <button
                key={mode}
                onClick={async () => {
                   const previousMode = currentMode
                   setCurrentMode(mode) // Optimistic update
                   setIsOpen(false)
                   try {
                     await updatePreference(preference.category, mode)
                   } catch (err) {
                     console.error('Failed to update preference:', err)
                     setCurrentMode(previousMode) // Rollback on error
                   }
                }}
                className={cn(
                  "flex w-full items-center justify-between px-4 py-3 text-sm font-semibold transition-colors hover:bg-background",
                  currentMode === mode ? "text-primary bg-primary/5" : "text-secondary-text"
                )}
              >
                <div className="flex items-center gap-2">
                  {React.createElement(modeLabels[mode].icon, { size: 13, strokeWidth: 2 })}
                  {modeLabels[mode].label}
                </div>
                {currentMode === mode && <Check size={14} strokeWidth={3} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
