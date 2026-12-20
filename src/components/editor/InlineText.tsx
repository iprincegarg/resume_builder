import { useEffect, useRef, useState } from 'react';

interface InlineTextProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  multiline?: boolean;
  /** Sizes a single-line input tightly to its exact text width so nothing clips and no extra blank gap appears */
  autoSize?: boolean;
  /** When true on a multiline field, pressing Enter commits & blurs instead of inserting a newline */
  blurOnEnter?: boolean;
  onEnterPress?: () => void;
  onEmptyBackspace?: () => void;
  autoFocus?: boolean;
}

function resizeTextarea(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto';
  // +2px buffer prevents clipping descenders (g, y, p, q) across fonts/zoom levels
  el.style.height = `${el.scrollHeight + 2}px`;
}

export function InlineText({
  value,
  onChange,
  placeholder = 'Click to edit...',
  className = '',
  style,
  multiline = false,
  autoSize = false,
  blurOnEnter = false,
  onEnterPress,
  onEmptyBackspace,
  autoFocus = false,
}: InlineTextProps) {
  const [draft, setDraft] = useState(value);
  const focusedRef = useRef(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!focusedRef.current) {
      setDraft(value);
    }
  }, [value]);

  // Re-measure textarea whenever content changes
  useEffect(() => {
    if (!multiline) return;
    resizeTextarea(areaRef.current);
  }, [draft, multiline]);

  // Re-measure textarea whenever its width changes (template switch, compact mode, sidebar resize, font load)
  useEffect(() => {
    if (!multiline) return;
    const el = areaRef.current;
    if (!el) return;

    let lastWidth = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth !== lastWidth) {
        lastWidth = el.clientWidth;
        resizeTextarea(el);
      }
    });
    ro.observe(el);

    const raf = requestAnimationFrame(() => resizeTextarea(el));
    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) resizeTextarea(el);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [multiline]);

  useEffect(() => {
    if (!autoFocus) return;
    if (multiline && areaRef.current) {
      areaRef.current.focus();
    } else if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus, multiline]);

  const commit = (next: string) => {
    if (next !== value) onChange(next);
  };

  if (multiline) {
    return (
      <textarea
        ref={areaRef}
        rows={1}
        value={draft}
        placeholder={placeholder}
        style={style}
        className={`inline-edit-field block w-full resize-none overflow-hidden break-words bg-transparent px-0.5 py-0 text-inherit leading-inherit placeholder:text-slate-300 ${className}`}
        onFocus={() => {
          focusedRef.current = true;
          resizeTextarea(areaRef.current);
        }}
        onChange={(e) => {
          setDraft(e.target.value);
          resizeTextarea(e.target);
        }}
        onBlur={() => {
          focusedRef.current = false;
          commit(draft);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            if (onEnterPress) {
              e.preventDefault();
              commit(draft);
              onEnterPress();
            } else if (blurOnEnter) {
              e.preventDefault();
              commit(draft);
              e.currentTarget.blur();
            }
          } else if (e.key === 'Backspace' && draft === '' && onEmptyBackspace) {
            e.preventDefault();
            onEmptyBackspace();
          }
        }}
      />
    );
  }

  const inputEl = (
    <input
      ref={inputRef}
      type="text"
      value={draft}
      placeholder={placeholder}
      style={style}
      className={`inline-edit-field bg-transparent px-0.5 py-0 text-inherit leading-inherit placeholder:text-slate-300 ${
        autoSize ? 'col-start-1 row-start-1 w-full min-w-[2ch]' : 'w-full'
      } ${className}`}
      onFocus={() => {
        focusedRef.current = true;
      }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        focusedRef.current = false;
        commit(draft);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit(draft);
          if (onEnterPress) {
            onEnterPress();
          } else {
            (e.currentTarget as HTMLInputElement).blur();
          }
        } else if (e.key === 'Backspace' && draft === '' && onEmptyBackspace) {
          e.preventDefault();
          onEmptyBackspace();
        }
      }}
    />
  );

  if (autoSize) {
    return (
      <span className="inline-grid max-w-full items-baseline align-baseline">
        {/* Invisible mirror sizes the input to exact rendered glyph width — zero clipping, zero dead trailing gap */}
        <span
          aria-hidden="true"
          style={style}
          className={`invisible pointer-events-none col-start-1 row-start-1 whitespace-pre px-0.5 py-0 text-inherit leading-inherit ${className}`}
        >
          {draft || placeholder}
        </span>
        {inputEl}
      </span>
    );
  }

  return inputEl;
}
