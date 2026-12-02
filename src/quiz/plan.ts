/**
 * The plan quiz's rule: which Microsoft 365 plan BUZ Tech would suggest on the phone.
 *
 * - More than 300 people: E5 with sensitive data or strict rules, otherwise E3 (Business plans stop at 300 users,
 *   and E3/E5 already include the installed apps and device management, so those two questions are skipped).
 * - 300 or fewer, and devices to manage or sensitive data: Business Premium.
 * - Otherwise, apps installed on computers: Business Standard; otherwise Business Basic.
 * - Interest in an AI assistant adds Copilot, which is sold on top of the plan.
 *
 * A question whose answer can't change the result is skipped, so the counter shows the real total.
 * No runtime imports: Node imports this file directly in tests/quiz.test.mjs.
 */

/** The asking order. Devices and sensitive data come before apps, so a Premium visitor answers three questions. */
export type QuestionId = 'people' | 'devices' | 'sensitive' | 'apps' | 'ai';

export type AnswerValues = {
  people: 'upTo300' | 'over300';
  devices: 'yes' | 'no';
  sensitive: 'yes' | 'no';
  apps: 'installed' | 'browser';
  ai: 'yes' | 'later';
};

export type Answers = Partial<AnswerValues>;

/** Each is also a ProductId, so the result's quote button can choose it in the form. */
export type QuizPlan = 'business-basic' | 'business-standard' | 'business-premium' | 'e3' | 'e5';

export type ReasonId =
  | 'people.upTo300'
  | 'people.over300'
  | 'devices.yes'
  | 'sensitive.yes'
  | 'sensitive.no'
  | 'apps.installed'
  | 'apps.browser'
  | 'ai.yes';

/** The answers each question offers, in the order the buttons show them. */
export const answerOptions: { [K in QuestionId]: AnswerValues[K][] } = {
  people: ['upTo300', 'over300'],
  devices: ['yes', 'no'],
  sensitive: ['yes', 'no'],
  apps: ['installed', 'browser'],
  ai: ['yes', 'later'],
};

/** The questions this visitor gets, given what is answered so far (earlier answers decide which later ones count). */
export function questionsFor(answers: Answers): QuestionId[] {
  if (answers.people === 'over300') return ['people', 'sensitive', 'ai'];
  if (answers.devices === 'yes') return ['people', 'devices', 'ai'];
  if (answers.sensitive === 'yes') return ['people', 'devices', 'sensitive', 'ai'];
  return ['people', 'devices', 'sensitive', 'apps', 'ai'];
}

/** The first question still unanswered, or null when the quiz is complete. */
export function nextQuestion(answers: Answers): QuestionId | null {
  return questionsFor(answers).find((id) => answers[id] === undefined) ?? null;
}

/** The suggested plan and the reasons behind it, from the visitor's own answers; null until every question counts. */
export function recommendPlan(answers: Answers): { plan: QuizPlan; copilot: boolean; reasons: ReasonId[] } | null {
  if (nextQuestion(answers) !== null) return null;
  const copilot = answers.ai === 'yes';
  const ai: ReasonId[] = copilot ? ['ai.yes'] : [];

  if (answers.people === 'over300') {
    const sensitive = answers.sensitive === 'yes';
    return { plan: sensitive ? 'e5' : 'e3', copilot, reasons: ['people.over300', sensitive ? 'sensitive.yes' : 'sensitive.no', ...ai] };
  }
  if (answers.devices === 'yes') return { plan: 'business-premium', copilot, reasons: ['people.upTo300', 'devices.yes', ...ai] };
  if (answers.sensitive === 'yes') return { plan: 'business-premium', copilot, reasons: ['people.upTo300', 'sensitive.yes', ...ai] };
  const installed = answers.apps === 'installed';
  return {
    plan: installed ? 'business-standard' : 'business-basic',
    copilot,
    reasons: ['people.upTo300', installed ? 'apps.installed' : 'apps.browser', ...ai],
  };
}
