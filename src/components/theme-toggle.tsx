"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
  const [theme, setTheme] = React.useState<"light" | "dark">("dark")

  React.useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(theme)
  }, [theme])

  return (
    <button
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      className={cn(
        "relative flex h-8 w-14 cursor-pointer items-center rounded-full border border-border-subtle bg-surface transition-colors duration-300 focus:outline-none",
        "hover:bg-opacity-80"
      )}
      aria-label="Toggle theme"
    >
      <div
        className={cn(
          "absolute left-1 flex h-6 w-6 transform items-center justify-center rounded-full bg-foreground text-background shadow-sm transition-transform duration-300",
          theme === "dark" ? "translate-x-6" : "translate-x-0"
        )}
      >
        {theme === "light" ? (
          <Sun size={14} strokeWidth={2.5} />
        ) : (
          <Moon size={14} strokeWidth={2.5} />
        )}
      </div>
    </button>
  )
}
