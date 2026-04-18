"use client"

import * as React from "react"
import { Header } from "@/components/dashboard/header"
import { ActiveCallCard } from "@/components/dashboard/active-call-card"
import { RoutingSection } from "@/components/dashboard/routing-section"
import { RecentCallsList } from "@/components/dashboard/recent-calls-list"
import { mockPreferences, mockCalls } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import { PhoneCall, ShieldCheck, Zap, Mail, Activity } from "lucide-react"

export default function DashboardPage() {
  const activeCall = mockCalls.find(c => c.phase !== 'ended')
  
  const stats = [
    { label: "Daily Screening", value: "24", icon: PhoneCall, color: "text-primary/70" },
    { label: "AI Handled", value: "18", icon: ShieldCheck, color: "text-primary/70" },
    { label: "Immediate Escalate", value: "2", icon: Zap, color: "text-warning/70" },
    { label: "Protocol Blocked", value: "4", icon: Mail, color: "text-danger/70" },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500 selection:bg-primary/10">
      <Header />
      
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-12">
          
          {/* KPI Signal Row - Inspired by Linear/Vercel */}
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
                <div className="space-y-8">
                   <div className="flex items-center gap-3">
                    <Activity size={16} className="text-secondary-text/30" strokeWidth={2.5} />
                    <h2 className="section-title">Active Intelligence</h2>
                  </div>
                  <ActiveCallCard call={activeCall} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface/30 p-12 text-center">
                  <p className="text-sm font-bold text-secondary-text/60 uppercase tracking-[0.2em] leading-loose">
                    Security protocol active • Chitti is standby
                  </p>
                </div>
              )}

              <RecentCallsList calls={mockCalls} />
            </div>

            {/* Sidebar Column */}
            <div className="lg:col-span-4 space-y-12">
              <div className="sticky top-24 space-y-12">
                <RoutingSection preferences={mockPreferences} calls={mockCalls} />
                
                <div className="p-6 border border-border-subtle bg-surface/30 rounded-lg space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={14} className="text-primary" />
                    <h3 className="section-title">System Protocol</h3>
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-secondary-text/80">
                    Your "Financial" routing is set to <span className="text-foreground underline underline-offset-4 decoration-primary/30">Ring Through</span>. This bypasses screening for banking institutions.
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
