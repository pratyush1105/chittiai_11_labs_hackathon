"use client"

import * as React from "react"
import { Settings2 } from "lucide-react"
import { CategoryRow } from "./category-row"
import { Preference, Call } from "@/lib/types"

interface RoutingSectionProps {
  preferences: Preference[]
  calls: Call[]
}

export function RoutingSection({ preferences, calls }: RoutingSectionProps) {
  // Mocking today counts based on total historical categories or random for demo
  const getTodayCount = (category: string) => {
    return calls.filter(c => c.category === category).length + Math.floor(Math.random() * 3)
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Settings2 size={16} className="text-foreground/40" />
        <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/40">Call Routing</h2>
      </div>

      <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface px-6 py-2 shadow-sm">
        {preferences.map((pref) => (
          <CategoryRow 
            key={pref.category} 
            preference={pref} 
            todayCount={getTodayCount(pref.category)}
          />
        ))}
        
        {/* TODO: Replace mock preferences with:
            // const prefs = await fetch('/api/preferences').then((r) => r.json())
        */}
      </div>
    </section>
  )
}
