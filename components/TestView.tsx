"use client";
import { ArrowRight, CircleCheck, CircleHelp, Clock, FastForward, Play, RotateCcw, Trash2 } from "lucide-react";
import { REASONS } from "@/lib/data";
import { BASE_RATE, inr, observed, pct, targetRate, weeklyUpside, weeksNeeded } from "@/lib/math";
import { primary, secondary } from "./GapView";

type Props = {
  inTest: Record<string, string>;
  remove: (id: string) => void;
  share: number;
  setShare: (n: number) => void;
  split: number;
  setSplit: (n: number) => void;
  week: number | null;
  setWeek: (n: number | null) => void;
  back: () => void;
};

const MAX_WEEKS = 12;

export function TestView({ inTest, remove, share, setShare, split, setSplit, week, setWeek, back }: Props) {
  const items = REASONS.filter((r) => inTest[r.id]).map((r) => ({ r, f: r.fixes.find((f) => f.id === inTest[r.id])! }));
  const shoppers = items.reduce((s, x) => s + x.r.count, 0);

  if (!items.length)
    return (
      <section className="rounded-2xl border border-line bg-white p-6 sm:p-10">
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">No changes to test yet</h1>
        <p className="mt-2 max-w-[56ch] text-[14px] leading-[22px] text-muted">Pick a reason shoppers went quiet, replay a training change on those chats, then add it here.</p>
        <button onClick={back} className={primary}>See the reasons<ArrowRight className="size-4" /></button>
      </section>
    );

  const target = targetRate(shoppers, share / 100);
  const weeks = weeksNeeded(target, split / 100);
  const tooSlow = weeks > MAX_WEEKS;
  const up = weeklyUpside(shoppers, share / 100);
  const running = week !== null;
  const o = running && week > 0 ? observed(week, target, split / 100) : null;
  const done = running && week >= weeks;
  const won = !!o && done && o.low > 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
      <section className="h-fit rounded-2xl border border-line bg-white p-4">
        <h2 className="text-[15px] font-semibold text-ink">Changes in this test</h2>
        <ul className="mt-2 divide-y divide-line">
          {items.map(({ r, f }) => (
            <li key={r.id} className="flex items-start gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium leading-5 text-ink">{f.title}</p>
                <p className="text-[12px] leading-5 text-muted">{f.tab} · {r.count} chats a week</p>
              </div>
              <button aria-label={`Remove ${f.title}`} onClick={() => remove(r.id)} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-wash hover:text-ink"><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
        <button onClick={back} className="mt-1 text-[13px] font-medium text-brand-dark hover:underline">Add another change</button>
      </section>

      <section className="rounded-2xl border border-line bg-white p-4 sm:p-6">
        {!running ? (
          <>
            <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-ink">
              {tooSlow ? "This test would take too long" : `Run it for ${weeks} ${weeks === 1 ? "week" : "weeks"} before you call it`}
            </h1>
            <p className="mt-2 max-w-[62ch] text-[14px] leading-[22px] text-muted">
              {tooSlow
                ? "The expected difference is too small for this store's traffic. Add another change, or move the split closer to half."
                : "Some shoppers get the new replies and the rest keep the current ones. The gap between the two is what the change earned."}
            </p>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="split" className="flex justify-between text-[13px]"><span>Shoppers who get the new replies</span><span className="tnum font-semibold text-ink">{split}%</span></label>
                <input id="split" type="range" min={10} max={50} step={5} value={split} onChange={(e) => setSplit(+e.target.value)} className="mt-2 w-full" />
              </div>
              <div>
                <label htmlFor="share2" className="flex justify-between gap-3 text-[13px]"><span>Quiet shoppers who&apos;ll now tap</span><span className="tnum font-semibold text-ink">{share}%</span></label>
                <input id="share2" type="range" min={5} max={60} step={5} value={share} onChange={(e) => setShare(+e.target.value)} className="mt-2 w-full" />
              </div>
            </div>

            <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
              <Stat k="Taps per showcase today" v={pct(BASE_RATE)} />
              <Stat k="What we expect" v={pct(target)} />
              <Stat k="If it holds for everyone" v={`${inr(up.value)} a week`} sub={`${up.carts.toFixed(1)} more carts`} />
            </dl>
            <button disabled={tooSlow} onClick={() => setWeek(0)} className={primary}><Play className="size-4" />Start the test</button>
          </>
        ) : (
          <>
            <Verdict done={done} won={won} week={week} weeks={weeks} />
            {o ? (
              <>
                <Intervals o={o} />
                <p className="mt-4 text-[13px] leading-5">
                  Difference so far: <span className="tnum font-semibold text-ink">{signed(o.diff)} points</span>, and the real figure is likely between {signed(o.low)} and {signed(o.high)}.
                  {!done && o.low > 0 && " It looks good already, but early leads often shrink."}
                </p>
                {won && (
                  <div className="mt-4 rounded-xl bg-tint p-4 text-[13px] leading-5">
                    <p className="font-medium text-ink">Safe to report: {inr(weeklyUpside(362, Math.max(0, o.low)).value)} to {inr(weeklyUpside(362, o.high).value)} a week in extra cart value</p>
                    <p className="mt-1">This is lift against shoppers who kept the old replies, so it leaves out sales that would have happened anyway.</p>
                  </div>
                )}
              </>
            ) : (
              <p className="mt-6 rounded-xl bg-[#f7f9fc] p-4 text-[13px] leading-5">No results yet. In the real product this fills in as shoppers chat. Here you can skip ahead.</p>
            )}
            <div className="flex flex-wrap gap-x-3">
              {!done && <button onClick={() => setWeek(week + 1)} className={primary}><FastForward className="size-4" />Skip ahead a week</button>}
              <button onClick={() => setWeek(null)} className={secondary}><RotateCcw className="size-4" />Reset the test</button>
            </div>
            <p className="mt-3 text-[12px] text-muted">Results are simulated.</p>
          </>
        )}
      </section>
    </div>
  );
}

const signed = (n: number) => (n >= 0 ? "+" : "-") + Math.abs(n * 100).toFixed(1);

function Verdict({ done, won, week, weeks }: { done: boolean; won: boolean; week: number; weeks: number }) {
  const [Icon, title, color] = !done
    ? [Clock, "Too early to call", "#973c00"] as const
    : won
      ? [CircleCheck, "Keep the changes", "#155dfc"] as const
      : [CircleHelp, "No clear difference", "#5b6474"] as const;
  return (
    <div>
      <div className="flex items-center gap-2">
        <Icon className="size-6" style={{ color }} aria-hidden />
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">{title}</h1>
      </div>
      <p className="mt-1 text-[14px] text-muted">Week {week} of {weeks}{done && !won ? ". Go back to the chats before trying again." : ""}</p>
      <div className="mt-3 flex gap-1" aria-hidden>
        {Array.from({ length: weeks }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < week ? "bg-brand" : "bg-line"}`} />)}
      </div>
    </div>
  );
}

function Intervals({ o }: { o: ReturnType<typeof observed> }) {
  const rows = [{ k: "New replies", v: o.test, c: "#155dfc" }, { k: "Current replies", v: o.hold, c: "#6a7282" }];
  const max = Math.max(0.4, Math.ceil(Math.max(...rows.map((r) => r.v.p + r.v.half)) * 10) / 10);
  const x = (n: number) => `${(Math.max(0, n) / max) * 100}%`;
  const ticks = Array.from({ length: Math.round(max * 10) + 1 }, (_, i) => i / 10);
  return (
    <figure className="mt-6">
      <figcaption className="text-[13px] font-medium text-ink">Shoppers who tapped a product <span className="font-normal text-muted">(line shows the likely range)</span></figcaption>
      <div className="mt-3 space-y-3">
        {rows.map((r) => (
          <div key={r.k} className="grid grid-cols-[104px_minmax(0,1fr)_52px] items-center gap-3 text-[13px]" title={`${r.v.x} of ${r.v.n} shoppers, likely ${pct(r.v.p - r.v.half)} to ${pct(r.v.p + r.v.half)}`}>
            <div><p>{r.k}</p><p className="tnum text-[12px] text-muted">{r.v.x} of {r.v.n}</p></div>
            <div className="relative h-8 rounded bg-[#f7f9fc]">
              <span className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full transition-all duration-300" style={{ left: x(r.v.p - r.v.half), width: x(2 * r.v.half), background: r.c }} />
              <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white transition-all duration-300" style={{ left: x(r.v.p), background: r.c }} />
            </div>
            <span className="tnum text-right font-semibold text-ink">{pct(r.v.p)}</span>
          </div>
        ))}
        <div className="grid grid-cols-[104px_minmax(0,1fr)_52px] gap-3 text-[11px] text-muted" aria-hidden>
          <span />
          <span className="tnum flex justify-between">{ticks.map((t) => <span key={t}>{Math.round(t * 100)}%</span>)}</span>
          <span />
        </div>
      </div>
    </figure>
  );
}

function Stat({ k, v, sub }: { k: string; v: string; sub?: string }) {
  return (
    <div className="bg-white p-4">
      <dt className="text-[12px] text-muted">{k}</dt>
      <dd className="tnum mt-1 text-[18px] font-semibold text-ink">{v}</dd>
      {sub && <dd className="tnum text-[12px] text-muted">{sub}</dd>}
    </div>
  );
}
