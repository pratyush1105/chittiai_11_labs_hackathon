"use client"

import * as React from "react"
import { Header } from "@/components/dashboard/header"
import { ActiveCallCard } from "@/components/dashboard/active-call-card"
import { RoutingSection } from "@/components/dashboard/routing-section"
import { RecentCallsList } from "@/components/dashboard/recent-calls-list"
import { mockPreferences, mockCalls } from "@/lib/mock-data"
import { getPreferences, getCalls } from "@/lib/api"
import { Call, Preference } from "@/lib/types"
import { cn } from "@/lib/utils"
import { PhoneCall, ShieldCheck, Zap, Mail, Activity, Loader2 } from "lucide-react"

export default function DashboardPage() {
  const [calls, setCalls] = React.useState<Call[]>([])
  const [preferences, setPreferences] = React.useState<Preference[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const fetchData = React.useCallback(async (showLoading = false) => {
    if (showLoading) setIsLoading(true)
    try {
      const [prefsData, callsData] = await Promise.all([
        getPreferences(),
        getCalls()
      ])
      setPreferences(prefsData)
      setCalls(callsData)
      setError(null)
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
      setError('Backend unreachable. Using fallback state.')
      if (preferences.length === 0) setPreferences(mockPreferences)
      if (calls.length === 0) setCalls(mockCalls)
    } finally {
      if (showLoading) setIsLoading(false)
    }
  }, [preferences.length, calls.length])

  React.useEffect(() => {
    fetchData(true)
    
    // Poll every 3 seconds for hackathon demo feel
    const interval = setInterval(() => fetchData(false), 3000)
    return () => clearInterval(interval)
  }, [fetchData])

  const activeCall = calls.find(c => c.phase !== 'ended')
  
  // Calculate real stats
  const totalCallsToday = calls.filter(c => {
    const start = new Date(c.started_at).getTime()
    const today = new Date().setHours(0,0,0,0)
    return start >= today
  }).length

  const aiHandled = calls.filter(c => c.phase === 'ended' && c.routed_mode === 'handle_sms').length
  const escalatingCount = calls.filter(c => c.phase === 'escalating').length
  const blockedCount = calls.filter(c => c.phase === 'blocked').length

  const stats = [
    { label: "Daily Screening", value: isLoading ? "..." : String(totalCallsToday), icon: PhoneCall, color: "text-primary/70" },
    { label: "AI Handled", value: isLoading ? "..." : String(aiHandled), icon: ShieldCheck, color: "text-primary/70" },
    { label: "Immediate Escalate", value: String(escalatingCount), icon: Zap, color: "text-warning/70" },
    { label: "Protocol Blocked", value: String(blockedCount), icon: Mail, color: "text-danger/70" },
  ]

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-bold uppercase tracking-widest text-secondary-text">Initialising Chitti System...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500 selection:bg-primary/10">
      <Header 
        activeSessions={calls.filter(c => c.phase !== 'ended').length} 
        totalHandled={aiHandled} 
      />
      
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-12">
          
          {error && (
             <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-2 text-[10px] font-bold text-primary uppercase tracking-[0.2em] text-center max-w-md mx-auto">
               System Mode : Local Standby ( {error} )
             </div>
          )}

          {/* KPI Signal Row */}
          <div className="grid grid-cols-2 gap-x-12 gap-y-8 lg:grid-cols-4 border-b border-border-subtle pb-8">
            {stats.map((stat) => (
              <div key={stat.label} className="group flex items-baseline gap-4 transition-opacity hover:opacity-100 opacity-95">
                <div className="flex flex-col">
                  <span className="text-sm font-bold uppercase tracking-widest text-secondary-text/60 mb-1 leading-tight">
                    {stat.label}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold tabular tracking-tighter text-foreground leading-none">
                      {stat.value}
                    </span>
                    <stat.icon size={16} strokeWidth={2.5} className={cn("opacity-70", stat.color)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            
            {/* Main Column */}
            <div className="flex flex-col gap-12 lg:col-span-8">
              {activeCall ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                   <div className="flex items-center gap-3">
                    <Activity size={16} className="text-danger animate-pulse" strokeWidth={2.5} />
                    <h2 className="section-title">Active Intelligence</h2>
                  </div>
                  <ActiveCallCard call={activeCall} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface/30 p-12 text-center">
                  <p className="text-xs font-bold text-secondary-text/40 uppercase tracking-[0.3em] leading-loose">
                    Security protocol active • Chitti is monitoring
                  </p>
                </div>
              )}

              <RecentCallsList calls={calls} />
            </div>

            {/* Sidebar Column */}
            <div className="lg:col-span-4 space-y-12">
              <div className="sticky top-24 space-y-12">
                <RoutingSection preferences={preferences} calls={calls} />
                
                <div className="p-6 border border-border-subtle bg-surface/30 rounded-lg space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={14} className="text-primary" />
                    <h3 className="section-title">System Protocol</h3>
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-secondary-text/80">
                    Your "Financial" routing is set to <span className="text-foreground underline underline-offset-4 decoration-primary/30">
                      {preferences.find(p => p.category === 'financial')?.routed_mode.replace('_', ' ') || 'Screening'}
                    </span>. This bypasses screening for banking institutions.
                  </p>
                  <button className="text-sm font-bold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors">Adjust Access Rights</button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      <footer className="mt-16 border-t border-border-subtle py-12 px-8 flex justify-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.4em] text-secondary-text/50">
          Chitti AI • Autonomous Privacy Screening • 2026
        </p>
      </footer>
    </div>
  )
}
