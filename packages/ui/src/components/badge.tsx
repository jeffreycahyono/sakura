import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib/utils.js';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        neutral: 'bg-[var(--muted)] text-[var(--muted-foreground)]',
        primary: 'bg-[var(--primary-soft)] text-[var(--primary)]',
        success: 'bg-[var(--success-soft)] text-[var(--success-foreground)]',
        warning: 'bg-[var(--warning-soft)] text-[var(--warning-foreground)]',
        destructive: 'bg-[var(--destructive-soft)] text-[var(--destructive-foreground)]',
        outline: 'border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
