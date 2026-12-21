import type { Metadata } from "next";
import { AssistantChat } from "@/features/ai/AssistantChat";

export const metadata: Metadata = { title: "Harvest Assistant", description: "Ask the KrishiHaat Harvest Assistant to find open harvests and explain how pre-ordering works." };

export default function AiAssistantPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-eyebrow text-amber-ink">Harvest Assistant</p>
        <h1 className="text-h1 mt-2 text-forest-deep">Find the right harvest, faster.</h1>
        <p className="mt-3 text-muted">Signed-in buyers can describe what they need and the assistant will point to matching open batches. Answers are AI-generated and only use public marketplace listings; always confirm price and availability on the batch page.</p>
      </header>
      <div className="mx-auto mt-8 max-w-3xl"><AssistantChat /></div>
    </div>
  );
}
