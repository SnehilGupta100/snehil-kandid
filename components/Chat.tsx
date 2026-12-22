import { Sparkles } from "lucide-react";
import type { Msg } from "@/lib/data";
import { inr } from "@/lib/math";

export function Bubble({ m }: { m: Msg }) {
  if (m.who === "shopper")
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-xl rounded-tr-[4px] bg-brand px-3 py-2 text-[13px] leading-5 text-white">{m.text}</p>
      </div>
    );
  return (
    <div className="flex gap-2">
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white">
        <Sparkles className="size-3" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="w-fit max-w-[92%] rounded-xl rounded-tl-[4px] border border-line bg-white px-3 py-2 text-[13px] leading-5">{m.text}</p>
        {m.products && (
          <div className="flex flex-wrap gap-2">
            {m.products.map((p) => (
              <div key={p.name} className="w-[132px] overflow-hidden rounded-xl border border-line bg-white">
                <div className="grid h-12 place-items-center" style={{ background: p.tint }}>
                  <span className="h-8 w-5 rounded-[4px] border border-black/10 bg-white/80" aria-hidden />
                </div>
                <div className="p-2">
                  <p className="text-[11px] font-medium leading-4 text-ink">{p.name}</p>
                  <p className="tnum mt-0.5 text-[11px]">
                    <span className="font-semibold text-ink">{inr(p.price)}</span>{" "}
                    {p.was && <s className="text-muted">{inr(p.was)}</s>}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
