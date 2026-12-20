import { Plus, Trash2 } from 'lucide-react';
import type { MyTimeSection } from '../../../types/resume';
import { useResumeStore } from '../../../store/useResumeStore';
import { InlineText } from '../InlineText';

export function MyTimeBlock({ section }: { section: MyTimeSection }) {
  const addMyTimeSlice = useResumeStore((s) => s.addMyTimeSlice);
  const updateMyTimeSlice = useResumeStore((s) => s.updateMyTimeSlice);
  const removeMyTimeSlice = useResumeStore((s) => s.removeMyTimeSlice);

  const total = section.items.reduce((sum, s) => sum + Math.max(0, s.hours), 0) || 1;
  const radius = 32;
  const circumference = 2 * Math.PI * radius;

  const arcs = section.items.reduce<{ id: string; color: string; dash: number; offset: number }[]>(
    (acc, slice) => {
      const pct = Math.max(0, slice.hours) / total;
      const dash = pct * circumference;
      const prev = acc[acc.length - 1];
      const offset = prev ? prev.offset + prev.dash : 0;
      acc.push({ id: slice.id, color: slice.color, dash, offset });
      return acc;
    },
    [],
  );

  return (
    <div className="relative space-y-2">
      <div className="flex items-center gap-3">
        <svg
          width="88"
          height="88"
          viewBox="0 0 88 88"
          className="shrink-0 -rotate-90"
        >
          <circle
            cx="44"
            cy="44"
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="12"
          />
          {arcs.map((arc) => (
            <circle
              key={arc.id}
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth="12"
              strokeDasharray={`${arc.dash} ${circumference}`}
              strokeDashoffset={-arc.offset}
            />
          ))}
        </svg>

        <div className="min-w-0 flex-1 space-y-1">
          {section.items.map((slice) => {
            const pct = Math.round((Math.max(0, slice.hours) / total) * 100);
            return (
              <div
                key={slice.id}
                className="group/slice flex items-center gap-1.5 text-[0.73em]"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                <div className="min-w-0 flex-1">
                  <InlineText
                    value={slice.label}
                    onChange={(label) =>
                      updateMyTimeSlice(section.id, slice.id, { label })
                    }
                    placeholder="Activity"
                    className="font-medium text-slate-700"
                  />
                </div>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={slice.hours}
                  onChange={(e) =>
                    updateMyTimeSlice(section.id, slice.id, {
                      hours: Math.max(1, parseInt(e.target.value, 10) || 1),
                    })
                  }
                  className="no-print hidden w-9 rounded border border-slate-200 px-0.5 text-right text-[10px] text-slate-600 group-hover/slice:block focus:block"
                  title="Relative weight"
                />
                <span className="shrink-0 font-mono text-[0.9em] font-semibold text-slate-500 group-hover/slice:hidden">
                  {pct}%
                </span>
                <button
                  onClick={() => removeMyTimeSlice(section.id, slice.id)}
                  className="no-print hidden rounded p-0.5 text-slate-300 hover:text-rose-500 group-hover/slice:inline-flex"
                  title="Remove slice"
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => addMyTimeSlice(section.id)}
        className="no-print absolute -bottom-4 left-0 z-20 hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700 group-hover/section:inline-flex"
      >
        <Plus className="h-3 w-3" />
        Add activity
      </button>
    </div>
  );
}
