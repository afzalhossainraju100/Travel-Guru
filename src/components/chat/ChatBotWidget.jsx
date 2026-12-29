import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaRobot, FaXmark, FaPaperPlane } from "react-icons/fa6";
import { aiApi } from "../../services";
import { money } from "../../lib/format";
import { sizedImageUrl } from "../../lib/images";

const STARTERS = [
  "Best budget trip this month?",
  "How do custom tours work?",
  "What's included in Bandarban?",
  "Where is my booking?",
];

const WELCOME = {
  role: "assistant",
  content: "Hi! I'm the JR Tour & Travels assistant. Ask me about destinations, prices, what's included, or the status of your booking.",
};

export default function ChatBotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const scroller = useRef(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      // Only role/content go to the server; the welcome message is UI-only.
      const history = next.slice(1).slice(-12).map(({ role, content: c }) => ({ role, content: c }));
      const reply = await aiApi.chat(history);
      setMessages((m) => [...m, { role: "assistant", content: reply.reply, packages: reply.packages }]);
    } catch (error) {
      setMessages((m) => [...m, { role: "assistant", content: error.message || "Sorry, I couldn't answer right now.", error: true }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-6 sm:right-6">
      {open ? (
        <section
          aria-label="Travel assistant chat"
          className="mb-3 flex h-[min(560px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-2xl"
        >
          <header className="flex items-center justify-between bg-primary px-4 py-3 text-primary-content">
            <div className="flex items-center gap-2">
              <FaRobot className="text-xl" />
              <div>
                <p className="font-bold leading-tight">JR travel assistant</p>
                <p className="text-xs text-primary-content/70">Answers from live JR Tour & Travels data</p>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm btn-circle text-primary-content" onClick={() => setOpen(false)} aria-label="Close chat">
              <FaXmark />
            </button>
          </header>

          <div ref={scroller} className="grow space-y-3 overflow-y-auto bg-base-200 p-3" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`chat ${m.role === "user" ? "chat-end" : "chat-start"}`}>
                <div className={`chat-bubble whitespace-pre-line text-sm ${m.role === "user" ? "chat-bubble-primary" : m.error ? "chat-bubble-error" : "bg-base-100 text-base-content"}`}>
                  {m.content}
                  {m.packages?.length ? (
                    <div className="mt-2 space-y-2">
                      {m.packages.map((p) => (
                        <Link key={p._id} to={`/packages/${p._id}`} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg bg-base-200 p-2 hover:bg-base-300">
                          {p.image ? <img src={sizedImageUrl(p.image, 120)} alt="" className="h-10 w-10 rounded object-cover" /> : null}
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-bold">{p.title}</span>
                            <span className="text-xs text-primary">{money(p.priceBdt)}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {busy ? (
              <div className="chat chat-start">
                <div className="chat-bubble bg-base-100"><span className="loading loading-dots loading-sm" /></div>
              </div>
            ) : null}
          </div>

          <div className="border-t border-base-300 p-3">
            {messages.length <= 1 ? (
              <div className="mb-2 flex flex-wrap gap-1">
                {STARTERS.map((s) => (
                  <button key={s} className="btn btn-xs btn-outline rounded-full" onClick={() => send(s)}>{s}</button>
                ))}
              </div>
            ) : null}
            <form
              className="join w-full"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input
                className="input join-item w-full"
                placeholder="Ask about any trip…"
                maxLength={2000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Message"
              />
              <button className="btn btn-primary join-item" disabled={busy || !input.trim()} aria-label="Send">
                <FaPaperPlane />
              </button>
            </form>
          </div>
        </section>
      ) : null}

      {/* Stationary target: a moving button is hard to hit; only the dot pulses. */}
      <button
        className="btn btn-primary btn-lg btn-circle relative shadow-xl"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close travel assistant" : "Open travel assistant"}
        aria-expanded={open}
      >
        {open ? <FaXmark /> : <FaRobot className="text-2xl" />}
        {!open ? (
          <span className="pointer-events-none absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-secondary" />
          </span>
        ) : null}
      </button>
    </div>
  );
}
