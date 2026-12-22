"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Ban, Check, CheckCheck, ChevronLeft, ChevronRight, CircleAlert, Loader2, Play, RotateCcw } from "lucide-react";
import { FUNNEL, INTERACTIONS, LOST, REASONS, SHOWCASES, type Fix, type Reason } from "@/lib/data";
import { inr, weeklyUpside } from "@/lib/math";
import { Bubble } from "./Chat";

const BLUES = ["#51a2ff", "#2b7fff", "#155dfc", "#1447e6", "#193cb8"];
const STEPS = ["Loading the chats", "Rewriting the replies", "Checking for replies that got worse"];

export type GapProps = {
  share: number;
  setShare: (n: number) => void;
  inTest: Record<string, string>;
  addToTest: (r: Reason, f: Fix) => void;
  removeFromTest: (id: string) => void;
  goToTest: () => void;
  reviewed: boolean;
  setReviewed: (b: boolean) => void;
  replayed: Record<string, boolean>;
  markReplayed: (key: string) => void;
};

export function GapView(p: GapProps) {
  const [id, setId] = useState(REASONS[0].id);
  const detail = useRef<HTMLDivElement>(null);
  const reason = REASONS.find((r) => r.id === id)!;

  function pick(next: string) {
    setId(next);
    if (window.innerWidth < 1024)
      requestAnimationFrame(() => detail.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div className="space-y-4">
      <Funnel />
      <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <section className="h-fit rounded-2xl border border-line bg-white p-4">
          <h2 className="text-[15px] font-semibold text-ink">Why they went quiet</h2>
          <p className="mt-1 text-[13px] leading-5 text-muted">{LOST} chats from the last 7 days, grouped by what was left unanswered.</p>
          <ul className="mt-3 space-y-1">
            {REASONS.map((r) => {
              const on = r.id === id;
              const done = p.inTest[r.id] || (r.id === "browsing" && p.reviewed);
              return (
                <li key={r.id}>
                  <button
                    onClick={() => pick(r.id)}
                    aria-pressed={on}
                    className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors ${on ? "border-brand/40 bg-tint" : "border-transparent hover:bg-wash"}`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[13px] font-medium leading-5 text-ink">{r.label}</span>
                      <span className="tnum text-[13px] font-semibold text-ink">{r.count}</span>
                    </span>
                    <span className="mt-1.5 block h-1.5 rounded-full bg-black/5">
                      <span className="block h-full rounded-full" style={{ width: `${(r.count / REASONS[0].count) * 100}%`, background: r.fixes.length ? "#2b7fff" : "#99a1af" }} />
                    </span>
                    {done && (
                      <span className="mt-1.5 flex items-center gap-1 text-[12px] text-brand-dark">
                        <Check className="size-3.5" aria-hidden />
                        {r.fixes.length ? "Change added to test" : "Left alone"}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <div ref={detail} className="min-w-0 scroll-mt-28">
          <Detail key={id} reason={reason} {...p} />
        </div>
      </div>
    </div>
  );
}

function Funnel() {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-10">
        <div className="lg:w-[340px]">
          <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-ink">
            {LOST} shoppers saw a product and went quiet
          </h1>
          <p className="mt-2 text-[14px] leading-[22px] text-muted">
            {SHOWCASES} chats reached a product card. Only {INTERACTIONS} shoppers tapped one. It&apos;s the biggest drop in the funnel, and the one better replies can fix.
          </p>
        </div>
        <ol className="flex-1 space-y-1.5" aria-label="Conversion funnel, last 7 days">
          {FUNNEL.map((s, i) => {
            const prev = FUNNEL[i - 1]?.value;
            const gap = s.label === "Interactions";
            return (
              <li key={s.label} className="grid grid-cols-[118px_minmax(0,1fr)_74px] items-center gap-3 text-[13px] sm:grid-cols-[140px_minmax(0,1fr)_96px]" title={prev ? `${s.value} of ${prev} continued` : undefined}>
                <span className={gap ? "font-semibold text-ink" : ""}>{s.label}</span>
                <span className="relative block h-6">
                  {gap && (
                    <span
                      className="absolute inset-y-0 left-0 rounded-[4px] border border-dashed border-[#e17100] bg-[#fffbeb]"
                      style={{ width: `${(SHOWCASES / FUNNEL[0].value) * 100}%` }}
                      aria-hidden
                    />
                  )}
                  <span className="absolute inset-y-0 left-0 rounded-[4px]" style={{ width: `${(s.value / FUNNEL[0].value) * 100}%`, background: BLUES[i] }} />
                </span>
                <span className="tnum text-right">
                  <span className="font-semibold text-ink">{s.value}</span>
                  {prev && <span className={`ml-1.5 ${gap ? "font-semibold text-[#973c00]" : "text-muted"}`}>{Math.round((s.value / prev) * 100)}%</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Detail({ reason, share, setShare, inTest, addToTest, removeFromTest, goToTest, reviewed, setReviewed, replayed, markReplayed }: GapProps & { reason: Reason }) {
  const [chatIx, setChatIx] = useState(0);
  const [fixId, setFixId] = useState(inTest[reason.id] ?? reason.fixes[0]?.id);
  const [step, setStep] = useState(-1); // -1 = idle
  const [showAfter, setShowAfter] = useState(true);
  const chat = reason.chats[chatIx];
  const fix = reason.fixes.find((f) => f.id === fixId);
  const key = `${reason.id}/${fixId}`;
  const ready = !!replayed[key];
  const running = step >= 0;

  useEffect(() => {
    if (step < 0) return;
    const t = setTimeout(() => {
      if (step < STEPS.length - 1) setStep(step + 1);
      else {
        setStep(-1);
        setShowAfter(true);
        markReplayed(key);
      }
    }, 500);
    return () => clearTimeout(t);
  }, [step, key, markReplayed]);

  const after = ready && showAfter && fix;
  const msgs = after ? [...chat.before.slice(0, lastAi(chat.before)), fix.after[chatIx]] : chat.before;
  const up = weeklyUpside(reason.count, share / 100);
  const active = inTest[reason.id] === fixId;

  return (
    <section className="rise rounded-2xl border border-line bg-white">
      <header className="border-b border-line p-4 sm:p-5">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">{reason.label}</h2>
        <p className="mt-1 max-w-[62ch] text-[14px] leading-[22px] text-muted">{reason.summary}</p>
        <p className="mt-2 text-[13px]">
          <span className="tnum font-semibold text-ink">{reason.count} chats</span>
          <span className="text-muted"> · mostly on </span>
          <span className="text-ink">{reason.topProduct}</span>
        </p>
      </header>

      <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Chat */}
        <div className="border-b border-line p-4 sm:p-5 xl:border-r xl:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink">{chat.shopper}</p>
              <p className="text-[12px] text-muted">{chat.channel} · {chat.when}</p>
            </div>
            {reason.chats.length > 1 && (
              <div className="flex items-center gap-1">
                <span className="tnum mr-1 text-[12px] text-muted">{chatIx + 1} of {reason.chats.length} samples</span>
                <IconBtn label="Previous chat" onClick={() => setChatIx((chatIx - 1 + reason.chats.length) % reason.chats.length)}><ChevronLeft className="size-4" /></IconBtn>
                <IconBtn label="Next chat" onClick={() => setChatIx((chatIx + 1) % reason.chats.length)}><ChevronRight className="size-4" /></IconBtn>
              </div>
            )}
          </div>

          {ready && fix && (
            <div className="mt-3 grid grid-cols-2 rounded-lg bg-wash p-1 text-[13px]" role="group" aria-label="Compare replies">
              {[["What was sent", false], ["With the change", true]].map(([l, v]) => (
                <button key={String(l)} onClick={() => setShowAfter(v as boolean)} aria-pressed={showAfter === v}
                  className={`rounded-md px-2 py-1.5 font-medium transition-colors ${showAfter === v ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}>{l}</button>
              ))}
            </div>
          )}

          <div className="mt-3 space-y-3 rounded-xl bg-[#f7f9fc] p-3">
            {msgs.map((m, i) => (
              <div key={`${chatIx}-${String(after && fix?.id)}-${i}`} className={after && i === msgs.length - 1 ? "rise rounded-xl ring-2 ring-brand/30 ring-offset-4 ring-offset-[#f7f9fc]" : ""}>
                <Bubble m={m} />
              </div>
            ))}
            {!after && (
              <p className="flex items-center gap-3 pt-1 text-[12px] text-[#973c00]">
                <span className="h-px flex-1 bg-[#e17100]/40" />
                {reason.fixes.length ? "Shopper went quiet here" : "Shopper left"}
                <span className="h-px flex-1 bg-[#e17100]/40" />
              </p>
            )}
          </div>
        </div>

        {/* Fix */}
        <div className="p-4 sm:p-5">
          {!fix ? (
            <div>
              <h3 className="text-[14px] font-semibold text-ink">Nothing to fix here</h3>
              <p className="mt-1 text-[14px] leading-[22px] text-muted">
                These {reason.count} shoppers didn&apos;t ask anything Kandid missed. Pushing them harder would only annoy them, so they&apos;re left out of the estimate.
              </p>
              <button onClick={() => setReviewed(!reviewed)} className={reviewed ? secondary : primary}>
                {reviewed ? <><RotateCcw className="size-4" />Put back on the list</> : <><Check className="size-4" />Leave these alone</>}
              </button>
            </div>
          ) : (
            <>
              <h3 className="text-[14px] font-semibold text-ink">Pick a training change</h3>
              <div className="mt-3 space-y-2" role="radiogroup" aria-label="Training change">
                {reason.fixes.map((f) => (
                  <button key={f.id} role="radio" aria-checked={f.id === fixId} disabled={running} onClick={() => setFixId(f.id)}
                    className={`flex w-full gap-3 rounded-xl border p-3 text-left transition-colors ${f.id === fixId ? "border-brand bg-tint" : "border-line hover:border-[#99a1af]"}`}>
                    <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border ${f.id === fixId ? "border-brand" : "border-[#99a1af]"}`}>
                      {f.id === fixId && <span className="size-2 rounded-full bg-brand" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium leading-5 text-ink">{f.title}</span>
                      <span className="mt-0.5 block text-[13px] leading-5">{f.text}</span>
                      <span className="mt-1 block text-[12px] text-muted">Goes in Train AI, {f.tab}</span>
                    </span>
                  </button>
                ))}
              </div>

              {!ready && !running && (
                <button onClick={() => setStep(0)} className={primary}><Play className="size-4" />Replay on {reason.count} chats</button>
              )}
              {running && (
                <ol className="mt-4 space-y-2 text-[13px]" aria-live="polite">
                  {STEPS.map((s, i) => (
                    <li key={s} className={`flex items-center gap-2 ${i > step ? "text-muted" : "text-ink"}`}>
                      {i < step ? <Check className="size-4 text-brand" /> : i === step ? <Loader2 className="size-4 animate-spin text-brand" /> : <span className="mx-1 size-2 rounded-full bg-line" />}
                      {s}
                    </li>
                  ))}
                </ol>
              )}

              {ready && (
                <div className="rise mt-4">
                  <Result fix={fix} count={reason.count} />
                  {fix.blocked ? (
                    <p className="mt-3 flex gap-2 rounded-xl bg-[#fef2f2] p-3 text-[13px] leading-5 text-[#9f0712]">
                      <Ban className="mt-0.5 size-4 shrink-0" aria-hidden />{fix.blocked}
                    </p>
                  ) : (
                    <>
                      <div className="mt-4 border-t border-line pt-4">
                        <label htmlFor="share" className="flex justify-between gap-3 text-[13px]">
                          <span>If this many of them tap a product next time</span>
                          <span className="tnum font-semibold text-ink">{share}%</span>
                        </label>
                        <input id="share" type="range" min={5} max={60} step={5} value={share} onChange={(e) => setShare(+e.target.value)} className="mt-2 w-full" />
                        <p className="mt-1 text-[13px] leading-5">
                          About <span className="tnum font-semibold text-ink">{up.carts.toFixed(1)} more carts</span> a week, worth <span className="tnum font-semibold text-ink">{inr(up.value)}</span>. It&apos;s only a guess until a test backs it up.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3">
                        {active ? (
                          <>
                            <button onClick={goToTest} className={primary}>Open the test<ArrowRight className="size-4" /></button>
                            <button onClick={() => removeFromTest(reason.id)} className={secondary}>Remove</button>
                          </>
                        ) : (
                          <button onClick={() => addToTest(reason, fix)} className={primary}>
                            {inTest[reason.id] ? "Use this one instead" : "Add to test"}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Result({ fix, count }: { fix: Fix; count: number }) {
  const rows = [
    { label: "Better", n: fix.better, color: "#155dfc", Icon: CheckCheck },
    { label: "No change", n: fix.same, color: "#99a1af", Icon: Check },
    { label: "Worse", n: fix.worse, color: "#d03b3b", Icon: CircleAlert },
  ];
  return (
    <div>
      <h3 className="text-[14px] font-semibold text-ink">Replay on {count} chats</h3>
      <div className="mt-2 flex h-3 gap-0.5" aria-hidden>
        {rows.filter((r) => r.n).map((r) => <span key={r.label} title={`${r.label}: ${r.n}`} className="rounded-[4px]" style={{ width: `${(r.n / count) * 100}%`, background: r.color }} />)}
      </div>
      <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
        {rows.map(({ label, n, color, Icon }) => (
          <div key={label} className="flex items-center gap-1.5">
            <Icon className="size-3.5" style={{ color }} aria-hidden />
            <dt>{label}</dt>
            <dd className="tnum font-semibold text-ink">{n}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[13px] leading-5 text-muted">{fix.note}</p>
    </div>
  );
}

function lastAi(m: { who: string }[]) {
  for (let i = m.length - 1; i >= 0; i--) if (m[i].who === "ai") return i;
  return m.length;
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return <button aria-label={label} onClick={onClick} className="grid size-8 place-items-center rounded-lg border border-line text-body hover:bg-wash">{children}</button>;
}

export const primary = "mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-[13px] font-medium text-white transition-colors hover:bg-brand-dark disabled:bg-[#99a1af]";
export const secondary = "mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-[#99a1af] bg-white px-5 text-[13px] font-medium text-ink transition-colors hover:bg-wash";
