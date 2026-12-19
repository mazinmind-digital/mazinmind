import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, ChevronDown, ExternalLink, Headphones, MessageCircle, Send, ShieldCheck, Wrench, X } from "lucide-react";
import { ReceptionistChallenge } from "./ReceptionistChallenge";
import { classifyReceptionistQuestion, containsPrivateDetails } from "@/lib/receptionistAI";
import { ReceptionistIntake } from "./ReceptionistIntake";
import { getChatReply, getMazinMindReplyByTopic, getTenant, installPrompts, type ChatMode } from "@/data/chatKnowledge";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: { label: string; href: string }[];
  nextPrompts?: string[];
  modelRouted?: boolean;
};

type WebsiteChatWidgetProps = {
  embedded?: boolean;
  initialMode?: ChatMode;
  siteName?: string;
  siteId?: string;
  initialIntake?: boolean;
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function greeting(mode: ChatMode, siteName: string, siteId: string): ChatMessage {
  const tenant = getTenant(siteId);
  return {
    id: makeId(),
    role: "assistant",
    text: mode === "install"
      ? `I’m the MazinMind installation guide for ${siteName}. I can explain how to add the chat to another website, what information is needed, and how to test it—without telephony.`
      : tenant.greeting,
    nextPrompts: mode === "install" ? installPrompts : tenant.visitorPrompts,
  };
}

export function WebsiteChatWidget({ embedded = false, initialMode = "visitor", siteName = "this website", siteId = "mazinmind", initialIntake = false }: WebsiteChatWidgetProps) {
  const tenant = getTenant(siteId);
  const [open, setOpen] = useState(embedded);
  const [hasOpened, setHasOpened] = useState(embedded);
  const isMazinMind = tenant.id === "mazinmind";
  const [intake, setIntake] = useState(initialIntake && isMazinMind);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<ChatMode>(initialMode);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [greeting(initialMode, siteName, siteId)]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [enhancedAI, setEnhancedAI] = useState(false);
  const [challengeToken, setChallengeToken] = useState("");
  const [challengeFailed, setChallengeFailed] = useState(false);
  const [challengeVersion, setChallengeVersion] = useState(0);
  const requestRef = useRef<AbortController | null>(null);
  const aiAvailable = isMazinMind && typeof window !== "undefined" && window.location.origin === "https://mazinmind.digital";
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => () => { requestRef.current?.abort(); }, []);

  const prompts = useMemo(() => mode === "install" ? installPrompts : tenant.visitorPrompts, [mode, tenant.visitorPrompts]);

  const switchMode = (nextMode: ChatMode) => {
    requestRef.current?.abort();
    requestRef.current = null;
    setEnhancedAI(false);
    setChallengeToken("");
    setChallengeFailed(false);
    setIsTyping(false);
    setIntake(false);
    setMode(nextMode);
    setMessages([greeting(nextMode, siteName, siteId)]);
    setInput("");
  };

  const sendMessage = async (value = input) => {
    const trimmed = value.trim();
    if (!trimmed || isTyping) return;

    if (isMazinMind && mode === "visitor" && /^(?:request a callback|request follow-up|contact the team|request a quote|talk to a human|send an inquiry)[.!?]?$/i.test(trimmed)) { setInput(""); setIntake(true); return; }
    const question = trimmed.slice(0, 500);
    if (isMazinMind && mode === "visitor" && containsPrivateDetails(question)) {
      setInput("");
      setMessages(current => [...current, { id: makeId(), role: "assistant", text: "For your privacy, please use Request follow-up to share contact details or project information. Never share credentials or sensitive data in chat.", nextPrompts: ["Request follow-up"] }]);
      return;
    }
    const fallback = getChatReply(question, mode, siteId);
    setInput("");
    setMessages(current => [...current, { id: makeId(), role: "user", text: question }]);
    setIsTyping(true);
    const controller = new AbortController();
    requestRef.current?.abort();
    requestRef.current = controller;
    let reply = fallback;
    let modelRouted = false;
    if (aiAvailable && enhancedAI && challengeToken && mode === "visitor" && question.length <= 400) {
      const topic = await classifyReceptionistQuestion(question, challengeToken, controller.signal);
      if (controller.signal.aborted) return;
      const approved = topic ? getMazinMindReplyByTopic(topic) : null;
      if (approved) { reply = approved; modelRouted = true; }
      setChallengeToken("");
      setChallengeFailed(false);
      setChallengeVersion(v => v + 1);
    }
    if (controller.signal.aborted) return;
    setMessages(current => [...current, { id: makeId(), role: "assistant", text: reply.answer, links: reply.links, nextPrompts: reply.nextPrompts, modelRouted }]);
    setIsTyping(false);
    requestRef.current = null;
  };

  const content = (
    <div className={`mm-chat-shell ${embedded ? "mm-chat-shell-embedded" : ""}`}>
      <header className="mm-chat-header">
          <div className="mm-chat-brand">
          <span className="mm-chat-icon"><Bot size={18} /></span>
          <div><strong>{isMazinMind ? "MazinMind Receptionist" : `${tenant.displayName} Chat`}</strong><span>{mode === "install" ? "Installation support" : isMazinMind ? "Website inquiries & follow-up" : `${tenant.industry} assistant`}</span></div>
        </div>
        {!embedded ? <button className="mm-chat-icon-button" onClick={() => { setOpen(false); launcherRef.current?.focus(); }} aria-label="Close chat"><X size={18} /></button> : null}
      </header>

      <div className="mm-chat-modebar" role="tablist" aria-label="Chat mode">
        <button className={mode === "visitor" && !intake ? "is-active" : ""} onClick={() => switchMode("visitor")} role="tab" aria-selected={mode === "visitor" && !intake}>Ask a question</button>
        {isMazinMind ? <button type="button" className={intake ? "is-active" : ""} role="tab" aria-selected={intake} onClick={() => { switchMode("visitor"); setIntake(true); }}><Headphones size={14} /> Request follow-up</button> : null}
        <button className={mode === "install" && !intake ? "is-active" : ""} onClick={() => switchMode("install")} role="tab" aria-selected={mode === "install" && !intake}><Wrench size={14} /> Install support</button>
      </div>

      {isMazinMind ? <div hidden={!intake} className="mm-intake-wrapper"><ReceptionistIntake onBack={() => switchMode("visitor")} /></div> : null}
      {!intake ? <>
      <div className="mm-chat-messages" ref={scrollRef} aria-live="polite">
        {messages.map((message) => (
          <div key={message.id} className={`mm-chat-message ${message.role === "user" ? "is-user" : "is-assistant"}`}>
            <div className="mm-chat-bubble">{message.text.split("\n").map((line, index) => <span key={`${message.id}-${index}`}>{line}{index < message.text.split("\n").length - 1 ? <br /> : null}</span>)}</div>
            {message.modelRouted ? <span className="text-[0.65rem] text-primary">AI-assisted topic match</span> : null}
            {message.links?.length ? <div className="mm-chat-links">{message.links.map((link) => <a key={link.href} href={link.href}>{link.label} <ExternalLink size={13} /></a>)}</div> : null}
            {message.role === "assistant" && message.nextPrompts?.length ? <div className="mm-chat-suggestions">{message.nextPrompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}</button>)}</div> : null}
          </div>
        ))}
        {isTyping ? <div className="mm-chat-message is-assistant"><div className="mm-chat-bubble mm-chat-typing">Thinking…</div></div> : null}
      </div>

      <div className="mm-chat-quick-actions">{prompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}</button>)}</div>
      <form className="mm-chat-form" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
        <input value={input} onChange={(event) => setInput(event.target.value)} maxLength={enhancedAI ? 400 : 500} placeholder={mode === "install" ? "Ask about installing the chat…" : "Ask a question…"} aria-label="Chat message" />
        <button type="submit" aria-label="Send message" disabled={!input.trim() || isTyping}><Send size={17} /></button>
      </form>
      {aiAvailable && mode === "visitor" ? <div className="mm-chat-ai-settings">
        <label className="flex items-start gap-2"><input type="checkbox" disabled={isTyping} checked={enhancedAI} onChange={event => { setEnhancedAI(event.target.checked); setChallengeToken(""); setChallengeFailed(false); setChallengeVersion(v => v + 1); }} /><span>Use enhanced AI routing <span className="text-muted-foreground">(optional)</span></span></label>
        {enhancedAI ? <><p className="mt-1 text-muted-foreground">Cloudflare processes short, non-sensitive questions to match an approved answer. Contact details stay in the follow-up form. <a className="text-primary underline" href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare privacy</a>.</p><ReceptionistChallenge key={challengeVersion} onToken={setChallengeToken} onError={setChallengeFailed} /><p className="mt-1" role="status">{challengeFailed ? "Verification unavailable — standard answers still work." : challengeToken ? "AI routing ready" : "Verifying browser — standard answers remain available."}</p></> : null}
      </div> : null}
      <p className="mm-chat-disclaimer"><ShieldCheck size={13} /> {isMazinMind ? "Knowledge-guided chat. Use Request follow-up for contact details." : "Knowledge-guided chat. No telephony or private keys are used."}</p>
      </> : null}
    </div>
  );

  if (embedded) return content;

  return <>
    {hasOpened ? <div className="mm-chat-panel" hidden={!open}>{content}</div> : null}
    <button ref={launcherRef} className={`mm-chat-launcher ${open ? "is-open" : ""}`} onClick={() => { setHasOpened(true); setOpen((current) => !current); }} aria-expanded={open} aria-label={open ? "Close MazinMind chat" : "Open MazinMind chat"}>
      {open ? <ChevronDown size={21} /> : <MessageCircle size={22} />}<span>{open ? "Close" : isMazinMind ? "Receptionist" : "Chat with us"}</span>
    </button>
  </>;
}
