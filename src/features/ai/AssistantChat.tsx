"use client";

import { Bot, RotateCcw, SendHorizontal, Sparkles, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { useSession } from "@/hooks/useSession";
import { askAssistant } from "@/lib/data";
import { ApiError } from "@/lib/http";
import { cn } from "@/lib/cn";
import { useFormat, useLang, useT, useTl } from "@/providers/PrefsProvider";
import type { Batch } from "@/types/domain";

type Msg =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; kind: "ai"; text: string; batches: Batch[] }
  | { id: number; role: "assistant"; kind: "degraded"; text: string; batches: Batch[] }
  | { id: number; role: "assistant"; kind: "error"; text: string; retryOf: string };

const MAX = 500;
/** Starter questions only — each one is sent to the real assistant like any typed question. */
const prompts = ["Which mangoes are available for pre-order?", "Find harvests from Rajshahi.", "Which harvests are arriving soon?", "How does pre-ordering work?"];

function Mini({ b }: { b: Batch }) {
  const t = useT();
  const f = useFormat();
  return (
    <Link href={`/batches/${b.id}`} className="group flex gap-3 rounded-xl border border-line bg-surface p-2.5 transition-colors hover:border-forest">
      <Image src={b.image} alt="" width={72} height={72} className="h-[72px] w-[72px] shrink-0 rounded-lg object-cover" />
      <span className="min-w-0 text-sm"><span className="block truncate font-bold text-forest-deep group-hover:underline">{b.title}</span><span className="text-meta block text-muted">{b.district} · {f.date(b.harvestDate)}</span><span className="block font-bold">{f.bdt(b.pricePerKg)}<span className="text-meta font-normal text-muted"> {t("/ kg")} · {t("{qty} left", { qty: f.kg(b.availableKg ?? b.totalKg - b.soldKg) })}</span></span></span>
    </Link>
  );
}

function ChatPanel() {
  const t = useT();
  const tl = useTl();
  const { lang } = useLang();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const idRef = useRef(1);
  const end = useRef<HTMLDivElement>(null);
  const ctl = useRef<AbortController | null>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs, thinking]);
  useEffect(() => () => ctl.current?.abort(), []);

  const ask = async (q: string, isRetry = false) => {
    const prompt = q.trim().slice(0, MAX);
    if (!prompt || thinking) return;
    const history: { role: "user" | "assistant"; text: string }[] = [];
    for (const m of msgs) { if (m.role === "user") history.push({ role: "user", text: m.text }); else if (m.kind === "ai") history.push({ role: "assistant", text: m.text }); }
    if (!isRetry) setMsgs((m) => [...m, { id: idRef.current++, role: "user", text: prompt }]);
    setText("");
    setThinking(true);
    ctl.current?.abort();
    ctl.current = new AbortController();
    try {
      const r = await askAssistant(prompt, history.slice(-6), lang, ctl.current.signal);
      const next: Msg = r.reply
        ? { id: idRef.current++, role: "assistant", kind: "ai", text: r.reply, batches: r.batches }
        : { id: idRef.current++, role: "assistant", kind: "degraded", text: r.error?.code === "AI_QUOTA" ? t("The assistant has reached its usage limit for now. Here are matching open harvests from the marketplace.") : t("The AI assistant is unavailable right now. Here are matching open harvests from the marketplace."), batches: r.batches };
      setMsgs((m) => [...m.filter((x) => !(x.role === "assistant" && x.kind === "error" && x.retryOf === prompt)), next]);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const errText = e instanceof ApiError && e.status === 401 ? t("Please log in as a buyer to use the Harvest Assistant.") : e instanceof ApiError && e.status === 429 ? t("You are sending messages too quickly. Please wait a moment and retry.") : e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 404 ? tl(e.message) : t("Could not reach the assistant. Check your connection and retry.");
      setMsgs((m) => [...m.filter((x) => !(x.role === "assistant" && x.kind === "error" && x.retryOf === prompt)), { id: idRef.current++, role: "assistant", kind: "error", retryOf: prompt, text: errText }]);
    } finally { setThinking(false); }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white"><Bot className="h-5 w-5" aria-hidden /></span><div><p className="font-bold text-forest-deep">{t("Harvest Assistant")}</p><Badge tone="neutral">{t("AI-generated · check details on the batch page")}</Badge></div></div>
        <Button variant="ghost" size="sm" disabled={msgs.length === 0 && !thinking} icon={<Trash2 className="h-4 w-4" aria-hidden />} onClick={() => { ctl.current?.abort(); setThinking(false); setMsgs([]); }}>{t("Clear")}</Button>
      </div>

      <div className="h-[min(30rem,58dvh)] space-y-4 overflow-y-auto px-4 py-5 sm:px-6" role="log" aria-live="polite" aria-label={t("Conversation")}>
        {msgs.length === 0 && !thinking && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-sage-soft text-forest"><Sparkles className="h-6 w-6" aria-hidden /></span>
            <p className="text-h3 mt-4 text-forest-deep">{t("Ask about harvests")}</p>
            <p className="mt-2 max-w-sm text-sm text-muted">{t("Ask about crops, districts or how pre-ordering works. Batch cards come straight from the marketplace; the written answer is AI-generated.")}</p>
          </div>
        )}
        {msgs.map((m) => m.role === "user" ? (
          <p key={m.id} className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand px-4 py-3 text-sm text-white">{m.text}</p>
        ) : (
          <div key={m.id} className="max-w-[92%] space-y-3">
            <div className={cn("rounded-2xl rounded-bl-md border px-4 py-3 text-sm", m.kind === "error" ? "border-danger/25 bg-danger-soft text-ink" : m.kind === "degraded" ? "border-amber/40 bg-amber-soft text-ink" : "border-line bg-canvas")}>
              {m.kind === "ai" && <Badge tone="neutral" className="mb-2">{t("AI-generated")}</Badge>}
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
              {m.kind === "error" && <Button size="sm" variant="secondary" className="mt-3" icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden />} onClick={() => ask(m.retryOf, true)}>{t("Retry")}</Button>}
            </div>
            {m.kind !== "error" && m.batches.length > 0 && (
              <div><p className="text-meta mb-1.5 font-semibold text-muted">{t("From the marketplace")}</p><div className="grid gap-2 sm:grid-cols-2">{m.batches.map((b) => <Mini key={b.id} b={b} />)}</div></div>
            )}
          </div>
        ))}
        {thinking && <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-canvas px-4 py-3" role="status" aria-label={t("Assistant is thinking")}>{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-sage" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>}
        <div ref={end} />
      </div>

      <div className="border-t border-line p-3 sm:p-4">
        <ul className="mb-3 flex gap-2 overflow-x-auto pb-1" aria-label={t("Suggested questions")}>
          {prompts.map((p) => <li key={p} className="shrink-0"><button onClick={() => ask(tl(p))} disabled={thinking} className="rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-forest hover:bg-sage-soft disabled:opacity-50">{tl(p)}</button></li>)}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex gap-2">
          <label htmlFor="ai-input" className="sr-only">{t("Message the Harvest Assistant")}</label>
          <input id="ai-input" value={text} maxLength={MAX} onChange={(e) => setText(e.target.value)} placeholder={t("Ask about crops, quantities or harvests…")} enterKeyHint="send" autoComplete="off" className="h-12 min-w-0 flex-1 rounded-full border border-line bg-surface px-5 text-[16px] focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/25" />
          <Button type="submit" size="icon" aria-label={t("Send message")} disabled={!text.trim() || thinking}><SendHorizontal className="h-5 w-5" aria-hidden /></Button>
        </form>
      </div>
    </div>
  );
}

/** The assistant is a buyer feature (the API requires a signed-in buyer). The page stays public; anonymous visitors get a login prompt instead of a connection error. */
export function AssistantChat() {
  const t = useT();
  const { user, status } = useSession();
  if (status === "anonymous" || (!user && status !== "loading")) {
    return (
      <div className="rounded-[1.5rem] border border-line bg-surface p-8 text-center shadow-card sm:p-12" data-testid="assistant-login-prompt">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage-soft text-forest"><Bot className="h-6 w-6" aria-hidden /></span>
        <h2 className="text-h3 mt-4 text-forest-deep">{t("Log in to ask the Harvest Assistant")}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">{t("The assistant is available to signed-in buyers. It only uses public marketplace listings, and answers are AI-generated.")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/login?next=/ai-assistant" className={buttonStyles("primary", "md")}>{t("Login")}</Link>
          <Link href="/register" className={buttonStyles("secondary", "md")}>{t("Create a buyer account")}</Link>
        </div>
      </div>
    );
  }
  if (user && user.role !== "user") {
    return (
      <div className="rounded-[1.5rem] border border-line bg-surface p-8 text-center shadow-card sm:p-12" data-testid="assistant-role-notice">
        <h2 className="text-h3 text-forest-deep">{t("The Harvest Assistant is for buyer accounts")}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">{user.role === "operator" ? t("You are signed in as an operator. Operators have the AI description writer on the Add Batch form.") : t("You are signed in as an administrator. Operators have the AI description writer on the Add Batch form.")}</p>
        <div className="mt-6"><Link href="/dashboard" className={buttonStyles("primary", "md")}>{t("Go to your dashboard")}</Link></div>
      </div>
    );
  }
  return <ChatPanel />;
}
