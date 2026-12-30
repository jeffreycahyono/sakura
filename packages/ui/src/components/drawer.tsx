import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../lib/utils.js';

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

export interface DrawerContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  side?: 'bottom' | 'left' | 'right';
}

export const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DrawerContentProps
>(({ className, children, side = 'bottom', ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#18202c]/45 backdrop-blur-[1px]" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed z-50 overflow-y-auto bg-[var(--surface)] shadow-[var(--shadow-md)] focus:outline-none',
        side === 'bottom' &&
          'inset-x-0 bottom-0 max-h-[88vh] rounded-t-[var(--radius-lg)] border-t border-[var(--border)] p-5',
        side === 'left' &&
          'inset-y-0 left-0 w-72 max-w-[85vw] border-r border-[var(--border)] p-5',
        side === 'right' &&
          'inset-y-0 right-0 w-full max-w-md border-l border-[var(--border)] p-5',
        className,
      )}
      {...props}
    >
      {side === 'bottom' && (
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--border-strong)]" />
      )}
      {children}
      <DialogPrimitive.Close
        aria-label="Tutup"
        className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
      >
        <X className="h-4 w-4" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DrawerContent.displayName = 'DrawerContent';

export const DrawerTitle = DialogPrimitive.Title;
export const DrawerDescription = DialogPrimitive.Description;
