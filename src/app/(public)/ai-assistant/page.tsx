import type { Metadata } from "next";
import { AssistantChat } from "@/features/ai/AssistantChat";
import { AssistantHeader } from "@/features/ai/AssistantHeader";

export const metadata: Metadata = { title: "Harvest Assistant", description: "Ask the KrishiHaat Harvest Assistant to find open harvests and explain how pre-ordering works." };

export default function AiAssistantPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <AssistantHeader />
      <div className="mx-auto mt-8 max-w-3xl"><AssistantChat /></div>
    </div>
  );
}
