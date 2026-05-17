"use client";

import { useState } from "react";

export function ChatPlaceholder() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [notice, setNotice] = useState("I'm a placeholder for a future AI chatbot.");

  function sendMessage() {
    if (!message.trim()) return;
    setSentMessage(message.trim());
    setMessage("");
    setNotice("This is just a placeholder. The AI chatbot is not connected yet.");
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <section className="mb-3 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-sm border border-white/15 bg-[#050a14] shadow-card">
          <div className="flex items-center justify-between border-b border-white/10 bg-surface-card px-4 py-3">
            <div>
              <h2 className="font-heading text-base font-semibold uppercase text-foreground">AI coach</h2>
              <p className="text-xs text-foreground-muted">Placeholder chat</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-sm font-semibold text-foreground-muted hover:text-foreground"
            >
              ×
            </button>
          </div>
          <div className="space-y-3 p-4">
            <div className="max-w-[85%] rounded-sm border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-foreground-muted">
              {notice}
            </div>
            {sentMessage ? (
              <div className="ml-auto max-w-[85%] rounded-sm bg-foreground px-3 py-2 text-sm text-black">
                {sentMessage}
              </div>
            ) : null}
          </div>
          <div className="flex gap-2 border-t border-white/10 p-3">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder="Message the coach..."
              className="min-w-0 flex-1 rounded-sm border border-white/15 bg-black px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted outline-none focus-visible:ring-2 focus-visible:ring-white"
            />
            <button
              type="button"
              onClick={sendMessage}
              className="rounded-sm bg-foreground px-3 py-2 text-sm font-semibold text-black"
            >
              Send
            </button>
          </div>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex size-14 items-center justify-center rounded-full border border-white/20 bg-surface-card text-foreground shadow-card transition hover:bg-surface-raised"
        aria-label="Open AI chatbot placeholder"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M5 6.5A3.5 3.5 0 0 1 8.5 3h7A3.5 3.5 0 0 1 19 6.5v5A3.5 3.5 0 0 1 15.5 15H11l-4.5 4v-4A3.5 3.5 0 0 1 5 11.5v-5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M8 8h8M8 11h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
