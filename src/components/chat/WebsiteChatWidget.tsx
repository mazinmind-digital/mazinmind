import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, ChevronDown, ExternalLink, MessageCircle, Send, ShieldCheck, Wrench, X } from "lucide-react";
import { getChatReply, getTenant, installPrompts, type ChatMode } from "@/data/chatKnowledge";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: { label: string; href: string }[];
  nextPrompts?: string[];
};

type WebsiteChatWidgetProps = {
  embedded?: boolean;
  initialMode?: ChatMode;
  siteName?: string;
  siteId?: string;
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

export function WebsiteChatWidget({ embedded = false, initialMode = "visitor", siteName = "this website", siteId = "mazinmind" }: WebsiteChatWidgetProps) {
  const tenant = getTenant(siteId);
  const [open, setOpen] = useState(embedded);
  const [mode, setMode] = useState<ChatMode>(initialMode);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [greeting(initialMode, siteName, siteId)]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  const prompts = useMemo(() => mode === "install" ? installPrompts : tenant.visitorPrompts, [mode, tenant.visitorPrompts]);

  const switchMode = (nextMode: ChatMode) => {
    setMode(nextMode);
    setMessages([greeting(nextMode, siteName, siteId)]);
    setInput("");
  };

  const sendMessage = (value = input) => {
    const trimmed = value.trim();
    if (!trimmed || isTyping) return;

    const reply = getChatReply(trimmed, mode, siteId);
    setInput("");
    setMessages((current) => [...current, { id: makeId(), role: "user", text: trimmed }]);
    setIsTyping(true);
    window.setTimeout(() => {
      setMessages((current) => [...current, { id: makeId(), role: "assistant", text: reply.answer, links: reply.links, nextPrompts: reply.nextPrompts }]);
      setIsTyping(false);
    }, 260);
  };

  const content = (
    <div className={`mm-chat-shell ${embedded ? "mm-chat-shell-embedded" : ""}`}>
      <header className="mm-chat-header">
          <div className="mm-chat-brand">
          <span className="mm-chat-icon"><Bot size={18} /></span>
          <div><strong>{tenant.displayName} Chat</strong><span>{mode === "install" ? "Installation support" : `${tenant.industry} assistant`}</span></div>
        </div>
        {!embedded ? <button className="mm-chat-icon-button" onClick={() => setOpen(false)} aria-label="Close chat"><X size={18} /></button> : null}
      </header>

      <div className="mm-chat-modebar" role="tablist" aria-label="Chat mode">
        <button className={mode === "visitor" ? "is-active" : ""} onClick={() => switchMode("visitor")} role="tab" aria-selected={mode === "visitor"}>New visitor</button>
        <button className={mode === "install" ? "is-active" : ""} onClick={() => switchMode("install")} role="tab" aria-selected={mode === "install"}><Wrench size={14} /> Install support</button>
      </div>

      <div className="mm-chat-messages" ref={scrollRef} aria-live="polite">
        {messages.map((message) => (
          <div key={message.id} className={`mm-chat-message ${message.role === "user" ? "is-user" : "is-assistant"}`}>
            <div className="mm-chat-bubble">{message.text.split("\n").map((line, index) => <span key={`${message.id}-${index}`}>{line}{index < message.text.split("\n").length - 1 ? <br /> : null}</span>)}</div>
            {message.links?.length ? <div className="mm-chat-links">{message.links.map((link) => <a key={link.href} href={link.href}>{link.label} <ExternalLink size={13} /></a>)}</div> : null}
            {message.role === "assistant" && message.nextPrompts?.length ? <div className="mm-chat-suggestions">{message.nextPrompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}</button>)}</div> : null}
          </div>
        ))}
        {isTyping ? <div className="mm-chat-message is-assistant"><div className="mm-chat-bubble mm-chat-typing">Thinking…</div></div> : null}
      </div>

      <div className="mm-chat-quick-actions">{prompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}</button>)}</div>
      <form className="mm-chat-form" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={mode === "install" ? "Ask about installing the chat…" : "Ask a question…"} aria-label="Chat message" />
        <button type="submit" aria-label="Send message" disabled={!input.trim() || isTyping}><Send size={17} /></button>
      </form>
      <p className="mm-chat-disclaimer"><ShieldCheck size={13} /> Knowledge-guided chat. No telephony or private keys are used.</p>
    </div>
  );

  if (embedded) return content;

  return <>
    {open ? <div className="mm-chat-panel">{content}</div> : null}
    <button className={`mm-chat-launcher ${open ? "is-open" : ""}`} onClick={() => setOpen((current) => !current)} aria-label={open ? "Close MazinMind chat" : "Open MazinMind chat"}>
      {open ? <ChevronDown size={21} /> : <MessageCircle size={22} />}<span>{open ? "Close" : "Chat with us"}</span>
    </button>
  </>;
}
