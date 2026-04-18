import React from 'react'

interface LogoProps {
  className?: string
  size?: number
}

export function Logo({ className, size = 24 }: LogoProps) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 40 40" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect x="0" y="0" width="40" height="40" rx="8" className="fill-primary/5" />
      <path 
        d="M20 10V30M12 18V22M28 15V25M34 20V20M6 20V20" 
        className="stroke-primary" 
        strokeWidth="3.5" 
        strokeLinecap="round" 
      />
    </svg>
  )
}
