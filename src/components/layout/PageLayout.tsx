import React from 'react'

interface PageLayoutProps {
  children: React.ReactNode
  fullBleed?: boolean  // true for Atlas page (no max-width constraint)
  className?: string
}

export function PageLayout({ children, fullBleed = false, className = '' }: PageLayoutProps) {
  if (fullBleed) {
    return (
      <main className={`flex-1 ${className}`}>
        {children}
      </main>
    )
  }

  return (
    <main className={`flex-1 w-full max-w-content mx-auto px-4 sm:px-6 lg:px-8 py-8 ${className}`}>
      {children}
    </main>
  )
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  badge?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({ title, subtitle, badge, actions, className = '' }: PageHeaderProps) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8 ${className}`}>
      <div className="flex flex-col gap-2">
        {badge && <div>{badge}</div>}
        <h1 className="font-display text-3xl font-semibold text-navy-500 tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-base text-[#3D4E5C] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex-shrink-0">{actions}</div>}
    </div>
  )
}
