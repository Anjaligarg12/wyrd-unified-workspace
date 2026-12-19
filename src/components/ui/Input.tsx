import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightAdornment?: ReactNode;
  onClear?: () => void;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    hint,
    error,
    leftIcon,
    rightAdornment,
    onClear,
    disabled,
    className,
    containerClassName,
    value,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  const showClear = Boolean(onClear) && Boolean(value) && !disabled;

  return (
    <div className={cn('w-full space-y-1.5', containerClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-text-secondary"
        >
          {label}
        </label>
      ) : null}

      <div className="relative flex items-center">
        {leftIcon ? (
          <span
            className="pointer-events-none absolute left-2.5 flex items-center text-text-muted"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        ) : null}

        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          value={value}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-9 w-full rounded-sm border bg-surface px-3 text-[13px] text-text-primary placeholder:text-text-muted transition-colors duration-150',
            'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent',
            'hover:border-border-strong disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-text-muted disabled:hover:border-border',
            error
              ? 'border-overdue-rail focus-visible:outline-overdue-rail'
              : 'border-border',
            leftIcon ? 'pl-8' : '',
            showClear || rightAdornment ? 'pr-9' : '',
            className,
          )}
          {...props}
        />

        {showClear ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear input"
            className="absolute right-2 inline-flex h-5 w-5 items-center justify-center rounded-sm text-text-muted hover:bg-surface-subtle hover:text-text-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : rightAdornment ? (
          <span className="absolute right-2.5 flex items-center text-text-muted">
            {rightAdornment}
          </span>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-overdue-fg">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
