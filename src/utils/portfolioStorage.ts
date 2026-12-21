import { CompletedScenarioRecord, StudentPortfolio } from '../types/game';
import { computePortfolioHash } from './codec';

const STORAGE_KEY = 'aq_student_portfolio_data';

/**
 * The student's finished challenges, kept in this browser only so they can stop and come back.
 * No name is ever kept here (Dec 2026, same rule as every lab): the name is typed on the Turn In tab
 * each time and lives only inside the code. Older saves that had a name (and the old
 * `aq_student_name` / `aq_student_period` keys) are cleaned out the first time they are read.
 */
export function getStoredPortfolio(): StudentPortfolio | null {
  try {
    localStorage.removeItem('aq_student_name');
    localStorage.removeItem('aq_student_period');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudentPortfolio;
    if (parsed && Array.isArray(parsed.scenarios)) {
      if (parsed.studentName || parsed.period) return writePortfolio(parsed.scenarios, parsed.portfolioId);
      return parsed;
    }
  } catch (e) {
    console.error('Failed to read student portfolio from localStorage', e);
  }
  return null;
}

/** Points for one challenge: full credit first try, half on the second, none after. */
const scenarioPoints = (s: CompletedScenarioRecord) =>
  s.logs && s.logs.length > 0
    ? s.logs.reduce((acc, l) => acc + (l.attempts.length === 1 ? 1 : l.attempts.length === 2 ? 0.5 : 0), 0)
    : (s.scorePercentage / 100) * s.totalQuestions;

/** The totals for a set of finished challenges (all of them, or just an assignment's). No name. */
export function summarizeScenarios(
  scenarios: CompletedScenarioRecord[],
  portfolioId = `AQ-PORT-${Date.now()}`
): Omit<StudentPortfolio, 'verificationHash'> {
  const overallTotalQuestions = scenarios.reduce((acc, s) => acc + s.totalQuestions, 0);
  const totalEarnedPoints = scenarios.reduce((acc, s) => acc + scenarioPoints(s), 0);
  return {
    studentName: '',
    period: '',
    portfolioId,
    updatedAt: new Date().toISOString(),
    totalScenariosCompleted: scenarios.length,
    overallScorePercentage: overallTotalQuestions > 0 ? Math.round((totalEarnedPoints / overallTotalQuestions) * 100) : 0,
    overallFirstTryCount: scenarios.reduce((acc, s) => acc + s.firstTryCorrectCount, 0),
    overallTotalQuestions,
    overallTotalAttempts: scenarios.reduce((acc, s) => acc + s.totalAttempts, 0),
    overallTimeSpentSeconds: scenarios.reduce((acc, s) => acc + s.timeSpentSeconds, 0),
    scenarios,
  };
}

function writePortfolio(scenarios: CompletedScenarioRecord[], portfolioId?: string): StudentPortfolio {
  const base = summarizeScenarios(scenarios, portfolioId);
  const full: StudentPortfolio = { ...base, verificationHash: computePortfolioHash(base) };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(full));
  } catch (e) {
    console.error('Failed to save student portfolio to localStorage', e);
  }
  return full;
}

export function saveCompletedScenario(record: CompletedScenarioRecord): StudentPortfolio {
  const existing = getStoredPortfolio();
  const scenarios: CompletedScenarioRecord[] = existing ? [...existing.scenarios] : [];
  // A replayed challenge replaces the earlier attempt (as before).
  const existingIndex = scenarios.findIndex((s) => s.scenarioId === record.scenarioId);
  if (existingIndex >= 0) scenarios[existingIndex] = record;
  else scenarios.push(record);
  return writePortfolio(scenarios, existing?.portfolioId);
}

/**
 * Teacher tools > Bring in a student's code: adds a code's challenges to this browser's work.
 * A challenge already done here keeps whichever score is better.
 */
export function mergeBroughtInPortfolio(incoming: StudentPortfolio): StudentPortfolio {
  const existing = getStoredPortfolio();
  const scenarios: CompletedScenarioRecord[] = existing ? [...existing.scenarios] : [];
  for (const s of incoming.scenarios) {
    const i = scenarios.findIndex((x) => x.scenarioId === s.scenarioId);
    if (i < 0) scenarios.push(s);
    else if (s.scorePercentage > scenarios[i].scorePercentage) scenarios[i] = s;
  }
  return writePortfolio(scenarios, existing?.portfolioId);
}

export function clearStudentPortfolio(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear student portfolio', e);
  }
}
