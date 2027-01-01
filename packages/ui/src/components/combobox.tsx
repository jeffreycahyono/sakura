import * as React from 'react';
import { Check, ChevronsUpDown, Loader2, Search, X } from 'lucide-react';
import { cn } from '../lib/utils.js';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  badges?: string[];
  searchText?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  id?: string;
  value: string | null | undefined;
  onValueChange: (value: string | null) => void;
  options: ComboboxOption[];
  selectedOption?: ComboboxOption | null;
  placeholder?: string;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (search: string) => void;
  shouldFilter?: boolean;
  isLoading?: boolean;
  allowClear?: boolean;
  clearLabel?: string;
  emptyTitle?: string;
  emptyAction?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

export function Combobox({
  id,
  value,
  onValueChange,
  options,
  selectedOption = null,
  placeholder = 'Pilih salah satu...',
  searchPlaceholder = 'Cari...',
  searchValue,
  onSearchChange,
  shouldFilter,
  isLoading = false,
  allowClear = false,
  clearLabel = 'Kosongkan pilihan',
  emptyTitle = 'Tidak ada hasil yang cocok.',
  emptyAction,
  disabled = false,
  className,
  'aria-label': ariaLabel,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [internalSearch, setInternalSearch] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const listboxId = React.useId();

  const effectiveSearch = searchValue !== undefined ? searchValue : internalSearch;
  const filterLocally = shouldFilter ?? onSearchChange === undefined;

  const filteredOptions = React.useMemo(() => {
    if (!filterLocally) return options;
    const query = effectiveSearch.trim().toLowerCase();
    if (!query) return options;
    return options.filter((opt) => {
      const haystack = `${opt.label} ${opt.description ?? ''} ${(opt.badges ?? []).join(' ')} ${opt.searchText ?? ''}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [options, filterLocally, effectiveSearch]);

  const resolvedSelected = React.useMemo(() => {
    if (!value) return null;
    return (
      options.find((opt) => opt.value === value) ??
      (selectedOption?.value === value ? selectedOption : null)
    );
  }, [value, options, selectedOption]);

  const setSearch = (next: string) => {
    if (searchValue === undefined) {
      setInternalSearch(next);
    }
    onSearchChange?.(next);
    setActiveIndex(0);
  };

  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  React.useEffect(() => {
    if (open) {
      setActiveIndex(0);
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const handleSelect = (opt: ComboboxOption) => {
    if (opt.disabled) return;
    onValueChange(opt.value);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!disabled) setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length,
      );
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length,
      );
      return;
    }

    if (e.key === 'Enter') {
      const target = filteredOptions[activeIndex];
      if (target && !target.disabled) {
        e.preventDefault();
        handleSelect(target);
      }
    }
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)} onKeyDown={handleKeyDown}>
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-haspopup="listbox"
          aria-label={ariaLabel}
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            'flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50',
            allowClear && resolvedSelected ? 'pr-16' : 'pr-9',
          )}
        >
          {resolvedSelected ? (
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-[var(--foreground)]">
                {resolvedSelected.label}
              </span>
              {resolvedSelected.description && (
                <span className="block truncate text-xs text-[var(--muted-foreground)] tabular-nums">
                  {resolvedSelected.description}
                </span>
              )}
            </span>
          ) : (
            <span className="truncate text-[var(--muted-foreground)]">{placeholder}</span>
          )}
        </button>

        {allowClear && resolvedSelected && !disabled && (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={(e) => {
              e.stopPropagation();
              onValueChange(null);
            }}
            className="absolute right-8 inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        <ChevronsUpDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 h-4 w-4 text-[var(--muted-foreground)]"
        />
      </div>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)]">
          <div className="border-b border-[var(--border)] bg-[var(--surface-muted)]/50 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <input
                ref={searchInputRef}
                type="text"
                value={effectiveSearch}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] pl-8 pr-8 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              />
              {effectiveSearch && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div
            id={listboxId}
            role="listbox"
            className="max-h-64 overflow-y-auto p-1.5"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-xs text-[var(--muted-foreground)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--primary)]" />
                <span>Mencari data...</span>
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="space-y-2.5 px-3 py-5 text-center">
                <p className="text-xs text-[var(--muted-foreground)]">{emptyTitle}</p>
                {emptyAction && <div className="flex justify-center">{emptyAction}</div>}
              </div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(opt)}
                    className={cn(
                      'flex min-h-[44px] w-full items-start justify-between gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                      isSelected
                        ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                        : isActive
                          ? 'bg-[var(--surface-muted)] text-[var(--foreground)]'
                          : 'text-[var(--foreground)] hover:bg-[var(--surface-muted)]/70',
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-medium">{opt.label}</span>
                        {opt.badges?.map((badge) => (
                          <span
                            key={badge}
                            className="inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted-foreground)]"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                      {opt.description && (
                        <div className="mt-0.5 truncate text-xs text-[var(--muted-foreground)] tabular-nums">
                          {opt.description}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
