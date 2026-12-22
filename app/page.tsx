"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlaskConical, Info, MessageCircleOff, Store, X } from "lucide-react";
import { GapView } from "@/components/GapView";
import { TestView } from "@/components/TestView";
import type { Fix, Reason } from "@/lib/data";

type View = "gap" | "test";

export default function Page() {
  const [view, setView] = useState<View>("gap");
  const [share, setShareRaw] = useState(25);
  const [split, setSplit] = useState(50);
  const [inTest, setInTest] = useState<Record<string, string>>({});
  const [week, setWeek] = useState<number | null>(null);
  const [reviewed, setReviewed] = useState(false);
  const [replayed, setReplayed] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{ msg: string; n: number } | null>(null);
  const about = useRef<HTMLDialogElement>(null);
  const count = Object.keys(inTest).length;

  const say = (msg: string) => setToast((t) => ({ msg, n: (t?.n ?? 0) + 1 }));
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const markReplayed = useCallback((key: string) => setReplayed((r) => ({ ...r, [key]: true })), []);

  function go(v: View) {
    setView(v);
    window.scrollTo({ top: 0 });
  }
  // Changing what is being tested makes earlier results meaningless, so the test starts over.
  function reset(msg: string) {
    say(week === null ? msg : `${msg}. The test was reset.`);
    setWeek(null);
  }
  function add(r: Reason, f: Fix) {
    setInTest((t) => ({ ...t, [r.id]: f.id }));
    reset("Added to test");
  }
  function remove(id: string) {
    setInTest((t) => Object.fromEntries(Object.entries(t).filter(([k]) => k !== id)));
    reset("Removed from test");
  }
  function setShare(n: number) {
    setShareRaw(n);
    if (week !== null) reset("Estimate changed");
  }

  const tabs = [
    { id: "gap" as const, label: "Showcase gap", Icon: MessageCircleOff },
    { id: "test" as const, label: "Test", Icon: FlaskConical, n: count },
  ];

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-3 px-4 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/kandid.svg" alt="Kandid" className="h-[22px] w-auto" />
          <span className="flex min-w-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[12px] text-ink">
            <Store className="size-3.5 shrink-0 text-brand" aria-hidden />
            <span className="truncate">Ritu &amp; Root</span>
          </span>
          <nav className="ml-4 hidden items-center gap-1 sm:flex" aria-label="Views"><Tabs tabs={tabs} view={view} go={go} /></nav>
          <button onClick={() => about.current?.showModal()} className="ml-auto flex h-9 shrink-0 items-center rounded-lg px-2 text-[13px] whitespace-pre text-body hover:bg-wash">
            <Info className="mr-1.5 size-4" aria-hidden />About<span className="hidden sm:inline"> this concept</span>
          </button>
        </div>
        <nav className="flex gap-1 border-t border-line px-3 py-1.5 sm:hidden" aria-label="Views"><Tabs tabs={tabs} view={view} go={go} /></nav>
      </header>

      <main className="mx-auto max-w-[1240px] px-4 py-4 sm:px-6 sm:py-6">
        {view === "gap" ? (
          <GapView share={share} setShare={setShare} inTest={inTest} addToTest={add} removeFromTest={remove} goToTest={() => go("test")} reviewed={reviewed}
            setReviewed={(b) => { setReviewed(b); say(b ? "Left alone" : "Back on the list"); }} replayed={replayed} markReplayed={markReplayed} />
        ) : (
          <TestView inTest={inTest} remove={remove} share={share} setShare={setShare} split={split} setSplit={setSplit} week={week} setWeek={setWeek} back={() => go("gap")} />
        )}
        <p className="mt-6 text-[12px] leading-5 text-muted">Concept by Snehil Gupta. Not an official Kandid product. The store, shoppers and chats are made up.</p>
      </main>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
        {toast && <p key={toast.n} className="rise rounded-full bg-ink px-4 py-2.5 text-[13px] text-white shadow-lg">{toast.msg}</p>}
      </div>

      <dialog ref={about} onClick={(e) => e.target === e.currentTarget && about.current?.close()} aria-labelledby="about-title"
        className="m-auto w-[min(520px,calc(100vw-32px))] rounded-2xl p-0 text-body backdrop:bg-ink/40">
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="about-title" className="text-[18px] font-semibold text-ink">What this is</h2>
            <button aria-label="Close" onClick={() => about.current?.close()} className="-mt-1 -mr-1 grid size-9 place-items-center rounded-lg hover:bg-wash"><X className="size-4" /></button>
          </div>
          <div className="mt-2 space-y-3 text-[14px] leading-[22px]">
            <p>Kandid&apos;s homepage shows a sample dashboard where 362 product showcases lead to 73 interactions. I wanted to know what happened to the other 289, so I built the screen I&apos;d want next.</p>
            <p><span className="font-medium text-ink">From kandid.ai:</span> the funnel counts, the Train AI tab names, and the ₹1,450 average order from the demo dashboard.</p>
            <p><span className="font-medium text-ink">Made up:</span> the store, the chats, how the 289 split by reason, the replay scores and the test results. Replies are pre-written. No AI model runs here.</p>
            <p><span className="font-medium text-ink">Real maths:</span> test length uses a standard two-group sample size (95% confidence, 80% power), with a two-week minimum.</p>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function Tabs({ tabs, view, go }: { tabs: { id: View; label: string; Icon: typeof Info; n?: number }[]; view: View; go: (v: View) => void }) {
  return tabs.map(({ id, label, Icon, n }) => (
    <button key={id} onClick={() => go(id)} aria-current={view === id ? "page" : undefined}
      className={`flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors ${view === id ? "bg-tint text-brand-dark" : "text-body hover:bg-wash"}`}>
      <Icon className="size-4" aria-hidden />{label}
      {!!n && <span className="tnum grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] text-white">{n}</span>}
    </button>
  ));
}
