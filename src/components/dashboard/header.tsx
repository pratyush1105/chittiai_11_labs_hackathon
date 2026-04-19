import { ThemeToggle } from "@/components/theme-toggle"
import { Logo } from "@/components/dashboard/logo"
import { cn } from "@/lib/utils"

interface HeaderProps {
  activeSessions?: number
  totalHandled?: number
}

export function Header({ activeSessions = 0, totalHandled = 0 }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3 group cursor-pointer transition-opacity hover:opacity-80">
            <Logo className="text-primary transition-transform duration-500" size={32} />
            <h1 className="text-lg font-bold tracking-tight text-foreground uppercase antialiased">Chitti AI</h1>
          </div>
          
          <div className="flex items-center gap-2 border-l border-border-subtle pl-8">
            <div className="h-1.5 w-1.5 rounded-full bg-status-green shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-bold text-foreground/90 tabular tracking-widest uppercase">
              Operational
            </span>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="hidden items-center gap-10 lg:flex tabular">
            <div className="flex flex-col items-end">
              <span className="text-sm font-bold text-foreground">{activeSessions} Session{activeSessions !== 1 ? 's' : ''}</span>
              <span className="text-[10px] font-bold text-secondary-text uppercase tracking-widest">Active Now</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-sm font-bold text-primary">{totalHandled} Handled Today</span>
              <span className="text-[10px] font-bold text-secondary-text uppercase tracking-widest">Global Stats</span>
            </div>
          </div>
          
          <div className="h-8 w-px bg-border-subtle" />
          
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
