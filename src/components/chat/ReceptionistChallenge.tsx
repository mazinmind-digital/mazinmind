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
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  remove: (id: string) => void;
};

type TurnstileWindow = Window & { turnstile?: TurnstileApi; mmReceptionistTurnstileLoaded?: () => void };
const challengeWindow = () => window as TurnstileWindow;
let scriptPromise: Promise<TurnstileApi> | null = null;
function loadTurnstile() {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    const win = challengeWindow();
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=mmReceptionistTurnstileLoaded";
    script.async = true;
    const finish = () => {
      window.clearTimeout(timeout);
      delete win.mmReceptionistTurnstileLoaded;
    };
    const fail = () => { finish(); script.remove(); reject(new Error("Verification unavailable")); };
    const timeout = window.setTimeout(fail, 12000);
    // Use Turnstile's documented explicit onload hook. ready() is incompatible
    // with an asynchronously loaded script and can throw before loading finishes.
    win.mmReceptionistTurnstileLoaded = () => {
      const api = win.turnstile;
      if (!api) { fail(); return; }
      finish();
      resolve(api);
    };
    script.onerror = fail;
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
