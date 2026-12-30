import * as React from 'react';
import { cn } from '../lib/utils.js';

export interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  backLink?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, action, backLink, className }: PageHeaderProps) {
  return (
    <div className={cn('mb-6 flex flex-col gap-3', className)}>
      {backLink && <div>{backLink}</div>}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">{title}</h1>
          {description && (
            <p className="mt-1 text-sm text-[var(--muted-foreground)] leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
      </div>
    </div>
  );
}
