import { useEffect, useRef, useState, type RefObject } from 'react';
import { useLang } from '../i18n/LanguageContext';
import { answerOptions, questionsFor, recommendPlan, type Answers, type QuestionId } from '../quiz/plan';
import { inquireHref, pagePath } from '../routes';
import { ArrowRight } from './icons';
import { SpecList } from './SpecList';
import { btn, textCta } from './ui';

type Step = QuestionId | 'result';

/*
  A new step arrives like the menus: a fade and a short slide (--dur-menu), through @starting-style, so it needs no
  keyframes. Only after the visitor's first answer (the first question is there at once) and only with motion allowed.
*/
const arrive =
  'motion-safe:transition-[opacity,translate] motion-safe:duration-(--dur-menu) ease-soft motion-safe:starting:translate-y-1.5 motion-safe:starting:opacity-0';
const label = 'block text-sm font-extrabold text-navy/80';

/**
 * The plan quiz (which-plan page): one question at a time, then one plan and the quote button with that plan chosen.
 * The rule is src/quiz/plan.ts. Focus moves to each new step's heading, which carries the counter, so keyboard and
 * screen-reader users follow along. The quiz needs JavaScript: until the page is live it stays hidden, and without
 * JavaScript the noscript card links to the plans and the quote form instead.
 */
export function PlanQuiz() {
  const { lang, t } = useLang();
  const q = t.quiz;
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState<Step>('people');
  const [moved, setMoved] = useState(false);
  const [ready, setReady] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // after hydration, so server and client markup match
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (moved) heading.current?.focus();
  }, [moved, step]);

  const list = questionsFor(answers);
  const go = (next: Step) => {
    setStep(next);
    setMoved(true);
  };
  const answer = (id: QuestionId, value: string) => {
    const next = { ...answers, [id]: value } as Answers;
    const order = questionsFor(next);
    setAnswers(next);
    go(order[order.indexOf(id) + 1] ?? 'result');
  };
  const restart = () => {
    setAnswers({});
    go('people');
  };

  const result = step === 'result' ? recommendPlan(answers) : null;

  return (
    <section className="surface-light bg-light py-16 text-navy lg:py-20">
      <div className="container-x">
        <noscript>
          <div className="max-w-3xl rounded-[1.25rem] border border-navy/12 bg-white p-6 sm:p-8 lg:p-10">
            <p className="text-lg text-pretty">{q.noScript}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={pagePath('microsoft-365', lang)} className={btn('outlineOnLight')}>
                {t.home.m365.compare}
              </a>
              <a href={pagePath('contact', lang)} className={btn('primaryOnLight')}>
                {t.cta}
              </a>
            </div>
          </div>
        </noscript>

        <div hidden={!ready} className="max-w-3xl rounded-[1.25rem] border border-navy/12 bg-white p-6 sm:p-8 lg:p-10">
          {result ? (
            <div key="result" data-quiz-step="result" className={arrive}>
              <h2 ref={heading} tabIndex={-1} className="outline-none">
                <span className={label}>{q.recommend}</span>
                <span className="mt-2 block text-2xl leading-snug font-extrabold text-balance break-words sm:text-3xl">
                  {t.products[result.plan]}
                  {result.copilot && ` ${q.plusCopilot}`}
                </span>
              </h2>
              <p className="mt-3 max-w-[38rem] text-lg text-pretty text-navy/85">
                {result.plan === 'e3' || result.plan === 'e5' ? t.m365.extras.items[result.plan] : t.m365.business.plans[result.plan].who}
              </p>
              <SpecList specs={result.reasons.map((id) => q.reasons[id])} iconClass="text-deep-teal" className="mt-6" />
              <p className="mt-6 max-w-[38rem] text-pretty text-navy/85">{q.mix}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={inquireHref(result.plan, lang, result.copilot ? 'copilot' : undefined)} className={btn('primaryOnLight')}>
                  {t.cta}
                  <span className="sr-only">{`: ${t.products[result.plan]}${result.copilot ? ` ${q.plusCopilot}` : ''}`}</span>
                </a>
                <button type="button" onClick={restart} className={btn('outlineOnLight')}>
                  {q.restart}
                </button>
              </div>
              <a href={inquireHref('audit', lang)} className={`${textCta} mt-4`}>
                {q.audit}
                <ArrowRight className="size-4" />
              </a>
            </div>
          ) : (
            <QuestionStep
              key={step}
              id={step === 'result' ? 'people' : step}
              counter={q.counter
                .replace('{n}', String(list.indexOf(step as QuestionId) + 1))
                .replace('{total}', String(list.length))}
              chosen={step === 'result' ? undefined : answers[step]}
              heading={heading}
              className={moved ? arrive : ''}
              onAnswer={answer}
              onBack={list.indexOf(step as QuestionId) > 0 ? () => go(list[list.indexOf(step as QuestionId) - 1]) : undefined}
            />
          )}
        </div>
      </div>
    </section>
  );
}

/** One question: its heading (with the counter, focused when it arrives), the answers as buttons, and "back". */
function QuestionStep({
  id,
  counter,
  chosen,
  heading,
  className,
  onAnswer,
  onBack,
}: {
  id: QuestionId;
  counter: string;
  chosen?: string;
  heading: RefObject<HTMLHeadingElement | null>;
  className: string;
  onAnswer: (id: QuestionId, value: string) => void;
  onBack?: () => void;
}) {
  const { t } = useLang();
  const q = t.quiz;
  const options = q.options[id] as Record<string, string>;
  return (
    <fieldset data-quiz-step={id} aria-labelledby="quiz-question" className={`min-w-0 ${className}`}>
      <h2 id="quiz-question" ref={heading} tabIndex={-1} className="outline-none">
        <span className={label}>{counter}</span>
        <span className="mt-2 block text-2xl leading-snug font-extrabold text-balance break-words sm:text-3xl">{q.questions[id]}</span>
      </h2>
      {q.hints[id] && <p className="mt-3 max-w-[38rem] text-lg text-pretty text-navy/85">{q.hints[id]}</p>}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {(answerOptions[id] as string[]).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={chosen === value}
            onClick={() => onAnswer(id, value)}
            className={`${btn(chosen === value ? 'primaryOnLight' : 'outlineOnLight')} max-sm:whitespace-normal`}
          >
            {options[value]}
          </button>
        ))}
      </div>
      {onBack && (
        <button type="button" onClick={onBack} className={`${textCta} mt-6`}>
          <ArrowRight className="size-4 rotate-180" />
          {q.back}
        </button>
      )}
    </fieldset>
  );
}
