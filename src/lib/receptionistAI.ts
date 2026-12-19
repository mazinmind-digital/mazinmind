export const RECEPTIONIST_AI_ENDPOINT = "https://mazinmind-receptionist-api.randocommando1976.workers.dev/api/v1/classify";

export function containsPrivateDetails(question: string): boolean {
  return /(?:\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|\d[\d\s().+\-]{6,}\d|https?:\/\/|\b(?:password|api\s*key|social security|credit card|my name is|my address|my phone|my email)\b)/i.test(question);
}

export async function classifyReceptionistQuestion(question: string, token: string, signal?: AbortSignal): Promise<string | null> {
  if (!token || !question.trim() || question.length > 400 || containsPrivateDetails(question)) return null;
  try {
    const response = await fetch(RECEPTIONIST_AI_ENDPOINT, {
      method: "POST", credentials: "omit", cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, token, consent: true }),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000),
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "intent" in data && typeof data.intent === "string" && data.intent !== "unknown") return data.intent;
  } catch { /* use approved local answers on any provider or network error */ }
  return null;
}
