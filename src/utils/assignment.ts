import { allScenarios } from '../data';

/**
 * Assignment links (Dec 2026, same idea as the other labs): `?a=<challenge ids>&t=<title>`.
 * Students who open one see only those challenges, a slim step bar walks them through in order,
 * and their code covers just those challenges and carries the title. Nothing is stored anywhere.
 * Challenge ids are saved in codes and links: never rename or remove one.
 */
export interface Assignment {
  title: string;
  ids: string[];
}

export function assignmentFromUrl(search = window.location.search): Assignment | null {
  const q = new URLSearchParams(search);
  const raw = q.get('a');
  if (!raw) return null;
  const wanted = raw.split(',');
  // In the app's own order (mixing, then recording), unknown ids dropped.
  const ids = allScenarios.filter((s) => wanted.includes(s.id)).map((s) => s.id);
  if (!ids.length) return null;
  return { title: (q.get('t') || 'Assignment').slice(0, 60), ids };
}

export function assignmentLink(ids: string[], title: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const q = new URLSearchParams();
  q.set('a', allScenarios.filter((s) => ids.includes(s.id)).map((s) => s.id).join(','));
  if (title.trim()) q.set('t', title.trim());
  return `${base}?${q.toString()}`;
}

/**
 * Where "Next" goes: the next unfinished assigned challenge after `afterId` (from the start when not given), else
 * null = Turn In (same rule as the other labs; the Turn In tab lists anything skipped).
 */
export function nextAssigned(a: Assignment, doneIds: string[], afterId?: string): string | null {
  const start = afterId && a.ids.includes(afterId) ? a.ids.indexOf(afterId) + 1 : 0;
  return a.ids.slice(start).find((id) => !doneIds.includes(id)) ?? null;
}
