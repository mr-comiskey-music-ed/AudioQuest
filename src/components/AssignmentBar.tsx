import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { allScenarios } from '../data';
import { Assignment, nextAssigned } from '../utils/assignment';

/**
 * The slim step bar for an assignment link with 2+ challenges (same pattern as the other labs): one chip per
 * assigned challenge (ticked when done), then Turn In. "Next" goes to the next unfinished assigned challenge after
 * the one on screen, else Turn In; it pulses once the current challenge is done. Phones show "Step n of m".
 */
export const AssignmentBar: React.FC<{
  assignment: Assignment;
  doneIds: string[];
  /** The challenge on screen (null = menu or Turn In). */
  currentId: string | null;
  currentDone: boolean;
  onTurnIn: boolean;
  onOpen: (id: string) => void;
  onTurnInClick: () => void;
}> = ({ assignment, doneIds, currentId, currentDone, onTurnIn, onOpen, onTurnInClick }) => {
  if (assignment.ids.length < 2) return null;
  const steps = assignment.ids.map((id) => allScenarios.find((s) => s.id === id)!).filter(Boolean);
  const nextId = nextAssigned(assignment, doneIds, currentId ?? undefined);
  const next = nextId ? steps.find((s) => s.id === nextId) : undefined;
  const index = onTurnIn ? steps.length : currentId ? steps.findIndex((s) => s.id === currentId) : -1;
  const pulse = currentDone || (!currentId && !onTurnIn);
  return (
    <div className="border-b border-slate-800 bg-slate-950/95 px-4 sm:px-6 py-1.5" data-testid="assignment-bar">
      <div className="max-w-7xl mx-auto flex items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-400 shrink-0 hidden sm:inline">{assignment.title}</span>
        <span className="text-[11px] font-semibold text-slate-300 shrink-0 sm:hidden">
          {index >= 0 ? `Step ${index + 1} of ${steps.length + 1}: ${index < steps.length ? steps[index].title : 'Turn In'}` : `${steps.length + 1} steps`}
        </span>
        <div className="hidden sm:flex items-center gap-1 overflow-x-auto flex-1 min-w-0">
          {steps.map((s, i) => {
            const done = doneIds.includes(s.id);
            const here = s.id === currentId;
            return (
              <button
                key={s.id}
                onClick={() => onOpen(s.id)}
                className={`px-2 py-0.5 rounded-md border text-[11px] whitespace-nowrap flex items-center gap-1 cursor-pointer ${
                  here ? 'border-amber-400 text-amber-300 bg-amber-500/10' : done ? 'border-emerald-600/50 text-emerald-300' : 'border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {done ? <Check className="w-3 h-3" /> : <span className="font-mono">{i + 1}</span>}
                {s.title}
              </button>
            );
          })}
          <button
            onClick={onTurnInClick}
            className={`px-2 py-0.5 rounded-md border text-[11px] whitespace-nowrap cursor-pointer ${onTurnIn ? 'border-rose-400 text-rose-300 bg-rose-500/10' : 'border-slate-800 text-slate-400 hover:text-white'}`}
          >
            Turn In
          </button>
        </div>
        {!onTurnIn && (
          <button
            onClick={() => (next ? onOpen(next.id) : onTurnInClick())}
            data-testid="assignment-bar-next"
            className={`ml-auto shrink-0 px-3 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
              pulse ? 'bg-amber-400 text-slate-950 animate-pulse motion-reduce:animate-none' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <span>Next: {next ? next.title : 'Turn In'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};
