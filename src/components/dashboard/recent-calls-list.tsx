"use client"

import * as React from "react"
import { History } from "lucide-react"
import { RecentCallCard } from "./recent-call-card"
import { Call } from "@/lib/types"

interface RecentCallsListProps {
  calls: Call[]
}

export function RecentCallsList({ calls }: RecentCallsListProps) {
  const endedCalls = calls
    .filter(c => c.phase === 'ended')
    .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime())

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <History size={16} className="text-foreground/40" />
        <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/40">Recent Calls</h2>
      </div>

      <div className="space-y-3">
        {endedCalls.length > 0 ? (
          endedCalls.map((call) => (
            <RecentCallCard key={call.id} call={call} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle bg-surface/50 py-12 text-center">
            <div className="mb-2 rounded-full bg-background p-3 text-foreground/20">
              <History size={24} />
            </div>
            <p className="text-sm font-medium text-foreground/40">No recent calls found</p>
          </div>
        )}
      </div>
      
      {/* TODO: Add Supabase Realtime subscription for 'calls' and 'preferences' tables */}
      {/* TODO: Replace mock calls with Supabase-backed data source */}
    </section>
  )
}
