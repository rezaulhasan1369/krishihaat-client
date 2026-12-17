"use client";

import { Bot, RotateCcw, SendHorizontal, Sparkles, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { listAllBatches } from "@/lib/data";
import { formatBDT, formatDate } from "@/lib/format";
import { deriveBatchStatus } from "@/lib/status";
import { cn } from "@/lib/cn";
import type { Batch } from "@/types/domain";

type Msg =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; kind: "example"; text: string; batches: Batch[] }
  | { id: number; role: "assistant"; kind: "error"; text: string; retryOf: string };

const prompts = [
  "Which mangoes are available for pre-order?",
  "Find harvests from Rajshahi.",
  "I need 10 kg of fresh fruit.",
  "Which harvests are arriving soon?",
  "How does pre-ordering work?",
];

/** Example answers for the suggested prompts ONLY. There is no AI engine here; free text shows a "not connected" error. */
async function exampleFor(prompt: string): Promise<{ text: string; batches: Batch[] } | null> {
  const open = (await listAllBatches()).filter((b) => deriveBatchStatus(b) === "open");
  switch (prompts.indexOf(prompt)) {
    case 0: return { text: "Example answer: these open batches are mangoes.", batches: open.filter((b) => b.cropName.includes("Mango")).slice(0, 3) };
    case 1: return { text: "Example answer: open harvests from Rajshahi.", batches: open.filter((b) => b.district === "Rajshahi").slice(0, 3) };
    case 2: return { text: "Example answer: fruit batches where a 10 kg order meets the minimum.", batches: open.filter((b) => b.category === "Fruit" && b.minOrderKg <= 10 && b.totalKg - b.soldKg >= 10).slice(0, 3) };
    case 3: return { text: "Example answer: the soonest planned harvest dates.", batches: [...open].sort((a, b) => +new Date(a.harvestDate) - +new Date(b.harvestDate)).slice(0, 3) };
    case 4: return { text: "Example answer: choose an open batch, order a quantity in kg (at or above the minimum), pay on the secure gateway, and the farmer group harvests and dispatches on the planned date.", batches: [] };
    default: return null;
  }
}

function Mini({ b }: { b: Batch }) {
  return (
    <Link href={`/batches/${b.id}`} className="group flex gap-3 rounded-xl border border-line bg-white p-2.5 transition-colors hover:border-forest">
      <Image src={b.image} alt="" width={72} height={72} className="h-[72px] w-[72px] shrink-0 rounded-lg object-cover" />
      <span className="min-w-0 text-sm"><span className="block truncate font-bold text-forest-deep group-hover:underline">{b.title}</span><span className="text-meta block text-muted">{b.district} · {formatDate(b.harvestDate)}</span><span className="block font-bold">{formatBDT(b.pricePerKg)}<span className="text-meta font-normal text-muted"> / kg · {b.totalKg - b.soldKg} kg left</span></span></span>
    </Link>
  );
}

export function AssistantChat() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const idRef = useRef(1);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs, thinking]);

  const ask = async (q: string, isRetry = false) => {
    const prompt = q.trim();
    if (!prompt || thinking) return;
    if (!isRetry) setMsgs((m) => [...m, { id: idRef.current++, role: "user", text: prompt }]);
    setText("");
    setThinking(true);
    await new Promise((r) => setTimeout(r, 900));
    const ex = await exampleFor(prompt);
    setMsgs((m) => [...m.filter((x) => !(x.role === "assistant" && x.kind === "error" && x.retryOf === prompt)),
      ex ? { id: idRef.current++, role: "assistant", kind: "example", ...ex } : { id: idRef.current++, role: "assistant", kind: "error", retryOf: prompt, text: "The Harvest Assistant is not connected yet, so I cannot answer free-text questions in this preview. Try one of the suggested prompts to see an example answer." }]);
    setThinking(false);
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-ivory px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-white"><Bot className="h-5 w-5" aria-hidden /></span><div><p className="font-bold text-forest-deep">Harvest Assistant</p><Badge tone="amber">Preview · not connected to Gemini</Badge></div></div>
        <Button variant="ghost" size="sm" disabled={msgs.length === 0 && !thinking} icon={<Trash2 className="h-4 w-4" aria-hidden />} onClick={() => setMsgs([])}>Clear</Button>
      </div>

      <div className="h-[min(30rem,58dvh)] space-y-4 overflow-y-auto px-4 py-5 sm:px-6" role="log" aria-live="polite" aria-label="Conversation">
        {msgs.length === 0 && !thinking && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-sage-soft text-forest"><Sparkles className="h-6 w-6" aria-hidden /></span>
            <p className="text-h3 mt-4 text-forest-deep">Ask about harvests</p>
            <p className="mt-2 max-w-sm text-sm text-muted">Pick a suggested prompt to see how answers and batch recommendations will look.</p>
          </div>
        )}
        {msgs.map((m) => m.role === "user" ? (
          <p key={m.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-forest px-4 py-3 text-sm text-white">{m.text}</p>
        ) : (
          <div key={m.id} className="max-w-[92%] space-y-3">
            <div className={cn("rounded-2xl rounded-bl-md border px-4 py-3 text-sm", m.kind === "error" ? "border-danger/25 bg-danger-soft text-ink" : "border-line bg-ivory")}>
              {m.kind === "example" && <Badge tone="amber" className="mb-2">Example response</Badge>}
              <p>{m.text}</p>
              {m.kind === "error" && <Button size="sm" variant="secondary" className="mt-3" icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden />} onClick={() => ask(m.retryOf, true)}>Retry</Button>}
            </div>
            {m.kind === "example" && m.batches.length > 0 && <div className="grid gap-2 sm:grid-cols-2">{m.batches.map((b) => <Mini key={b.id} b={b} />)}</div>}
          </div>
        ))}
        {thinking && <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-ivory px-4 py-3" role="status" aria-label="Assistant is thinking">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-sage" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>}
        <div ref={end} />
      </div>

      <div className="border-t border-line p-3 sm:p-4">
        <ul className="mb-3 flex gap-2 overflow-x-auto pb-1" aria-label="Suggested prompts">
          {prompts.map((p) => <li key={p} className="shrink-0"><button onClick={() => ask(p)} disabled={thinking} className="rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold text-forest hover:bg-sage-soft disabled:opacity-50">{p}</button></li>)}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex gap-2">
          <label htmlFor="ai-input" className="sr-only">Message the Harvest Assistant</label>
          <input id="ai-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about crops, quantities or harvests…" enterKeyHint="send" autoComplete="off" className="h-12 min-w-0 flex-1 rounded-full border border-line bg-white px-5 text-[16px] focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/25" />
          <Button type="submit" size="icon" aria-label="Send message" disabled={!text.trim() || thinking}><SendHorizontal className="h-5 w-5" aria-hidden /></Button>
        </form>
      </div>
    </div>
  );
}
