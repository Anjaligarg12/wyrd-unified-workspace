import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/utils/cn';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  disabled?: boolean;
  content?: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: 'underline' | 'segmented';
  ariaLabel: string;
  className?: string;
  panelClassName?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'underline',
  ariaLabel,
  className,
  panelClassName,
}: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstEnabled = items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? '';
  const [internalValue, setInternalValue] = useState(defaultValue ?? firstEnabled);

  const activeId = value ?? internalValue;
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  const selectTab = (id: string) => {
    if (value === undefined) {
      setInternalValue(id);
    }
    onChange?.(id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabledIndexes = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);
    const currentPos = enabledIndexes.indexOf(index);
    if (currentPos === -1) return;

    let nextIndex: number | undefined;
    if (event.key === 'ArrowRight') {
      nextIndex = enabledIndexes[(currentPos + 1) % enabledIndexes.length];
    } else if (event.key === 'ArrowLeft') {
      nextIndex =
        enabledIndexes[(currentPos - 1 + enabledIndexes.length) % enabledIndexes.length];
    } else if (event.key === 'Home') {
      nextIndex = enabledIndexes[0];
    } else if (event.key === 'End') {
      nextIndex = enabledIndexes[enabledIndexes.length - 1];
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      const target = items[nextIndex];
      selectTab(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'flex items-center overflow-x-auto',
          variant === 'underline'
            ? 'gap-1 border-b border-border'
            : 'inline-flex gap-1 rounded-sm border border-border bg-surface-subtle p-1',
        )}
      >
        {items.map((item, index) => {
          const isActive = item.id === activeItem?.id;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabId}
              role="tab"
              type="button"
              disabled={item.disabled}
              aria-selected={isActive}
              aria-controls={item.content !== undefined ? panelId : undefined}
              tabIndex={isActive ? 0 : -1}
              onClick={() => {
                if (!item.disabled) selectTab(item.id);
              }}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45',
                variant === 'underline'
                  ? cn(
                      'border-b-2 px-3 py-2.5 -mb-px',
                      isActive
                        ? 'border-accent text-text-primary'
                        : 'border-transparent text-text-muted hover:border-border-strong hover:text-text-primary',
                    )
                  : cn(
                      'rounded-[4px] px-3 py-1.5 text-xs',
                      isActive
                        ? 'bg-surface text-text-primary ring-1 ring-border'
                        : 'text-text-secondary hover:text-text-primary',
                    ),
              )}
            >
              <span>{item.label}</span>
              {item.count !== undefined ? (
                <span
                  className={cn(
                    'rounded-sm px-1.5 py-0.25 font-mono text-[10.5px] tabular-nums',
                    isActive
                      ? 'bg-accent-soft text-accent'
                      : 'bg-surface-subtle text-text-muted',
                  )}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {activeItem && activeItem.content !== undefined ? (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className={cn('pt-4 focus-visible:outline-none', panelClassName)}
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
