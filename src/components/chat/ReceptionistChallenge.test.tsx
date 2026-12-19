import { render, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ReceptionistChallenge } from "./ReceptionistChallenge";

test("waits for the documented Turnstile onload callback without calling ready", async () => {
  const win = window as Window & {
    turnstile?: { render: ReturnType<typeof vi.fn>; remove: ReturnType<typeof vi.fn>; ready: ReturnType<typeof vi.fn> };
    mmReceptionistTurnstileLoaded?: () => void;
  };
  const onToken = vi.fn();
  const onError = vi.fn();
  const api = { render: vi.fn().mockReturnValue("widget-id"), remove: vi.fn(), ready: vi.fn(() => { throw new Error("Async ready unsupported"); }) };
  const widget = render(<ReceptionistChallenge onToken={onToken} onError={onError} />);
  const script = document.querySelector<HTMLScriptElement>('script[src*="challenges.cloudflare.com/turnstile"]');
  expect(script?.src).toContain("onload=mmReceptionistTurnstileLoaded");
  expect(api.render).not.toHaveBeenCalled();
  win.turnstile = api;
  win.mmReceptionistTurnstileLoaded?.();
  await waitFor(() => expect(api.render).toHaveBeenCalledTimes(1));
  expect(api.ready).not.toHaveBeenCalled();
  expect(api.render.mock.calls[0][1].action).toBe("receptionist_chat");
  api.render.mock.calls[0][1].callback("synthetic-test-token");
  expect(onToken).toHaveBeenCalledWith("synthetic-test-token");
  widget.unmount();
  expect(api.remove).toHaveBeenCalledWith("widget-id");
  const nextWidget = render(<ReceptionistChallenge onToken={onToken} onError={onError} />);
  await waitFor(() => expect(api.render).toHaveBeenCalledTimes(2));
  expect(document.querySelectorAll('script[src*="challenges.cloudflare.com/turnstile"]').length).toBe(1);
  nextWidget.unmount();
  script?.remove();
  delete win.turnstile;
});
