import type { Metadata } from "next";
import { AssistantChat } from "@/features/ai/AssistantChat";

export const metadata: Metadata = { title: "Harvest Assistant", description: "Preview of the KrishiHaat Harvest Assistant, which will recommend open harvests once connected." };

export default function AiAssistantPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-eyebrow text-amber-ink">Harvest Assistant</p>
        <h1 className="text-h1 mt-2 text-forest-deep">Find the right harvest, faster.</h1>
        <p className="mt-3 text-muted">Describe what you need and the assistant will recommend matching open batches. The live Gemini connection is not enabled yet — this is an interface preview with clearly labelled example answers.</p>
      </header>
      <div className="mx-auto mt-8 max-w-3xl"><AssistantChat /></div>
    </div>
  );
}
