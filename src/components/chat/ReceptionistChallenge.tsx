import { useEffect, useRef } from "react";

const SITEKEY = "0x4AAAAAAG35ozlV6KHVB3s8";
type TurnstileOptions = {
  sitekey: string;
  action: string;
  theme: "dark";
  size: "flexible";
  appearance: "interaction-only";
  callback: (token: string) => void;
  "error-callback": () => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
};
type TurnstileApi = {
  ready: (callback: () => void) => void;
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  remove: (id: string) => void;
};

const getApi = () => (window as Window & { turnstile?: TurnstileApi }).turnstile;
let scriptPromise: Promise<TurnstileApi> | null = null;
function loadTurnstile() {
  const existing = getApi();
  if (existing) return new Promise<TurnstileApi>(resolve => existing.ready(() => resolve(existing)));
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    const timeout = window.setTimeout(() => { script.remove(); reject(new Error("Verification timed out")); }, 12000);
    script.onload = () => {
      const api = getApi();
      if (!api) { window.clearTimeout(timeout); script.remove(); reject(new Error("Verification unavailable")); return; }
      api.ready(() => { window.clearTimeout(timeout); resolve(api); });
    };
    script.onerror = () => { window.clearTimeout(timeout); script.remove(); reject(new Error("Verification unavailable")); };
    document.head.appendChild(script);
  }).catch(error => { scriptPromise = null; throw error; });
  return scriptPromise;
}

export function ReceptionistChallenge({ onToken, onError }: { onToken: (token: string) => void; onError: (failed: boolean) => void }) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    let id: string | undefined;
    let api: TurnstileApi | undefined;
    void loadTurnstile().then(value => {
      if (!active || !container.current) return;
      api = value;
      id = api.render(container.current, { sitekey: SITEKEY, action: "receptionist_chat", theme: "dark", size: "flexible", appearance: "interaction-only",
        callback: token => { if (active) { onError(false); onToken(token); } },
        "error-callback": () => { if (active) { onToken(""); onError(true); } },
        "expired-callback": () => { if (active) onToken(""); },
        "timeout-callback": () => { if (active) { onToken(""); onError(true); } },
      });
    }).catch(() => { if (active) onError(true); });
    return () => { active = false; if (id && api) api.remove(id); };
  }, [onToken, onError]);
  return <div ref={container} className="mm-receptionist-challenge" aria-label="Cloudflare security verification" />;
}
