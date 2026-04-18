"use client"

import * as React from "react"
import { ChevronDown, MessageSquare, History, ShieldOff, ShieldCheck, Clock, Play } from "lucide-react"
import { Call } from "@/lib/types"
import { cn, formatTime, formatDate } from "@/lib/utils"

interface RecentCallCardProps {
  call: Call
}

export function RecentCallCard({ call }: RecentCallCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)
  const isBlocked = call.routed_mode === "block"

  return (
    <div className={cn(
      "group overflow-hidden transition-all duration-300 border-b border-border-subtle/70 last:border-0",
      isExpanded ? "bg-surface" : "hover:bg-background/40"
    )}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-left focus:outline-none"
      >
        <div className="flex items-center gap-4 flex-1">
          <div className={cn(
            "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border shadow-sm transition-transform duration-300",
            isBlocked ? "bg-danger/5 border-danger/10 text-danger" : "bg-primary/5 border-primary/10 text-primary"
          )}>
            {isBlocked ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
          </div>
          
          <div className="flex items-center gap-3">
            <h4 className="text-base font-semibold tracking-tight text-foreground">{call.caller_number}</h4>
            <div className="flex items-center gap-1.5 text-sm font-medium text-secondary-text/60 tabular uppercase">
               {formatTime(call.started_at)}
            </div>
          </div>

          <p className="line-clamp-1 text-sm font-medium text-secondary-text/80 ml-4 overflow-hidden text-ellipsis">
            {call.summary || (isBlocked ? "Threat neutralized" : "Screening successful")}
          </p>
        </div>

        <div className="flex items-center gap-6 pl-4 ml-6">
          <div className="hidden flex-wrap gap-2 lg:flex">
             {call.category && (
                <span className="text-[11px] font-semibold lowercase text-secondary-text/60 border border-border-subtle/50 px-2 rounded-full">
                  {call.category}
                </span>
              )}
          </div>
          <ChevronDown 
            size={14} 
            className={cn("text-secondary-text/20 transition-transform duration-300", isExpanded && "rotate-180")} 
          />
        </div>
      </button>

      {isExpanded && (
        <div className="px-16 py-8 animate-in slide-in-from-top-2 duration-400 bg-background/20">
          <div className="max-w-2xl space-y-8">
            <div className="space-y-1">
              <h5 className="section-title">Session Summary</h5>
              <p className="text-base font-medium leading-relaxed text-secondary-text/90">
                {call.summary || "Call completed after screening. Chitti categorized this as " + call.category + "."}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                <h6 className="text-[13px] font-bold uppercase tracking-widest text-secondary-text/60">Full Log</h6>
                <div className="flex gap-4">
                  <button className="text-[11px] font-bold uppercase tracking-widest text-secondary-text hover:text-foreground transition-colors flex items-center gap-1.5 ">
                    <Play size={10} fill="currentColor" /> Play Recording
                  </button>
                </div>
              </div>
              
              <div className="space-y-6">
                 {call.transcript?.split('\n').map((line, i) => {
                    const isChitti = line.startsWith('Chitti:')
                    const speaker = line.split(':')[0]
                    return (
                      <div key={i} className="flex gap-8 group">
                        <div className={cn(
                          "w-12 shrink-0 text-sm font-semibold uppercase tracking-wider pt-0.5",
                          isChitti ? "text-primary opacity-80" : "text-secondary-text/60 opacity-60"
                        )}>
                          {isChitti ? 'AI' : 'User'}
                        </div>
                        <p className="text-base leading-relaxed text-foreground transition-opacity font-medium">
                          {line.replace(/^(Chitti:|[^:]+:)\s*/, '')}
                        </p>
                      </div>
                    )
                 })}
              </div>
            </div>
            
            <div className="flex gap-6 pt-4 border-t border-border-subtle/50">
              <button className="text-xs font-bold uppercase tracking-widest text-secondary-text hover:text-foreground transition-colors">Flag Session</button>
              <button className="text-xs font-bold uppercase tracking-widest text-secondary-text hover:text-foreground transition-colors">Improve AI Result</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
