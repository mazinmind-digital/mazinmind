import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router-dom";
import { WebsiteChatWidget } from "@/components/chat/WebsiteChatWidget";
import type { ChatMode } from "@/data/chatKnowledge";

export default function Chat() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") === "install" ? "install" : "visitor";
  const siteId = searchParams.get("site") || "mazinmind";
  const siteName = siteId === "james-corkery" ? "James Corkery Electrician" : siteId === "mazinmind" ? "MazinMind Digital" : "the customer website";

  return <main className="mm-chat-page">
    <Helmet><title>MazinMind Website Chat</title><meta name="robots" content="noindex, nofollow" /></Helmet>
    <WebsiteChatWidget embedded initialMode={mode as ChatMode} siteName={siteName} siteId={siteId} initialIntake={searchParams.get("mode") === "intake"} />
  </main>;
}
