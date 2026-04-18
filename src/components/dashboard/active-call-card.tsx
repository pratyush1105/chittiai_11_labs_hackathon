"use client"

import * as React from "react"
import { Phone, PhoneForwarded, MessageSquare, AlertCircle, ShieldCheck } from "lucide-react"
import { Call } from "@/lib/types"
import { cn, formatTime } from "@/lib/utils"

interface ActiveCallCardProps {
  call: Call
}

export function ActiveCallCard({ call }: ActiveCallCardProps) {
  const [elapsed, setElapsed] = React.useState(0)

  React.useEffect(() => {
    const start = new Date(call.started_at).getTime()
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [call.started_at])

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s.toString().padStart(2, "0")}`
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-border-subtle bg-surface shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all duration-700">
      {call.phase === "escalating" && (
        <div className="flex items-center justify-center gap-2 bg-danger px-4 py-1.5 text-[10px] font-semibold text-white">
          <AlertCircle size={12} className="animate-pulse" />
          Connecting you to this call...
        </div>
      )}

      <div className="p-6 lg:p-8 space-y-6">
        {/* Call Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-teal text-primary-teal-foreground">
                <Phone size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-foreground">{call.caller_number}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-bold text-secondary-text tabular">
                    Connected • {formatElapsed(elapsed)}
                  </span>
                  <div className="h-1.5 w-1.5 rounded-full bg-border-subtle" />
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                    <ShieldCheck size={16} /> AI Screening
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary border border-primary/20">
                {call.phase}
              </span>
              {call.category && (
                <span className="inline-flex items-center rounded-full bg-secondary-text/10 px-3 py-1 text-sm font-bold text-secondary-text border border-border-subtle lowercase">
                  {call.category}
                </span>
              )}
              {call.routed_mode && (
                <span className="inline-flex items-center rounded-full bg-secondary-text/10 px-3 py-1 text-sm font-bold text-secondary-text border border-border-subtle lowercase">
                  routing via {call.routed_mode.replace("_", " ")}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Linear-style Transcript Feed */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-border-subtle pb-4">
            <h4 className="section-title">Session Feed</h4>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-danger/5 rounded-full">
              <div className="h-1 w-1 animate-pulse rounded-full bg-danger" />
              <span className="text-sm font-semibold text-danger lowercase">listening</span>
            </div>
          </div>

          <div className="max-h-[380px] overflow-y-auto pr-4 -mr-4 custom-scrollbar lg:max-h-[500px]">
            <div className="space-y-8 py-2">
              {call.transcript?.split('\n').map((line, i) => {
                const isChitti = line.startsWith('Chitti:')
                const content = line.replace(/^(Chitti:|[^:]+:)\s*/, '')
                return (
                  <div key={i} className="flex gap-8 group">
                    <div className={cn(
                      "w-16 shrink-0 text-sm font-semibold uppercase tracking-wider pt-1 transition-opacity group-hover:opacity-100",
                      isChitti ? "text-primary opacity-80" : "text-secondary-text/60 opacity-60"
                    )}>
                      {isChitti ? 'Chitti' : 'Caller'}
                    </div>
                    <p className="text-base leading-relaxed text-foreground transition-opacity font-medium">
                      {content}
                    </p>
                  </div>
                )
              })}
              
              <div className="flex gap-8 group">
                <div className="w-16 shrink-0 text-sm font-semibold uppercase tracking-wider pt-1 text-secondary-text/60 opacity-60">
                  Caller
                </div>
                <div className="flex gap-1.5 h-5 items-center">
                  <div className="h-1 w-1 animate-bounce rounded-full bg-secondary-text/30" style={{ animationDelay: '0ms' }} />
                  <div className="h-1 w-1 animate-bounce rounded-full bg-secondary-text/30" style={{ animationDelay: '200ms' }} />
                  <div className="h-1 w-1 animate-bounce rounded-full bg-secondary-text/30" style={{ animationDelay: '400ms' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="h-1 w-full bg-border-subtle/30">
        <div className="h-full w-[65%] bg-primary transition-all duration-1000 ease-in-out" />
      </div>
    </div>
  )
}
