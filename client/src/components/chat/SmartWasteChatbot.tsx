import { useMemo, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { sendChatMessage } from "../../services/api";

type ChatRole = "user" | "assistant";
type ChatItem = {
  id: string;
  role: ChatRole;
  text: string;
};

/**
 * Step 2 local rule-based logic.
 * This always works even when backend is unavailable.
 */
function getLocalBotReply(raw: string): string {
  const message = raw.toLowerCase().trim();
  if (!message) return "Please enter a message.";
  if (/\b(hi|hello|hey)\b/.test(message)) {
    return "Hello! I can help with bins, alerts, routes, analytics, and notifications.";
  }
  if (
    /\b(full|overflow|critical)\b/.test(message) &&
    /\b(bin|bins|container|containers|dustbin|dustbins)\b/.test(message)
  ) {
    return "Bins above 80% are treated as full. Open Alerts for critical bins.";
  }
  if (/\bhow many\b.*\bfull\b.*\bbin/.test(message) || /\bfull bins\b/.test(message)) {
    return "Dummy data: about 7 bins are currently above 80% capacity.";
  }
  if (/\b(alert|alerts|alarm)\b/.test(message)) {
    return "There are 3 critical alerts and 5 warning alerts right now (demo response).";
  }
  if (/\b(route|routing|optimi[sz]e|path|truck)\b/.test(message)) {
    return "A new optimized route can be generated from the Routes page.";
  }
  if (/\b(dashboard|summary|kpi|trucks active|total bins)\b/.test(message)) {
    return "Dashboard shows total bins, full bins, and active trucks in real time.";
  }
  if (/\b(analytics|chart|trend|report)\b/.test(message)) {
    return "Analytics page shows daily waste collection and fill trends.";
  }
  return "I didn’t fully get that. Try: 'show full bins', 'alerts', 'route help', or 'dashboard summary'.";
}

function nextId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function SmartWasteChatbot() {
  // Step 1: toggleable floating chat widget UI.
  const [open, setOpen] = useState(false);
  // Step 2+: message list state.
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: nextId(),
      role: "assistant",
      text: "Hi! Ask me about full bins, alerts, or route status.",
    },
  ]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const unreadHint = useMemo(() => (!open ? "Need help?" : ""), [open]);

  async function onSend() {
    const content = text.trim();
    if (!content || loading) return;

    // Push user message immediately for responsive UX.
    const userMsg: ChatItem = { id: nextId(), role: "user", text: content };
    setMessages((prev) => [...prev, userMsg]);
    setText("");
    setLoading(true);

    try {
      // Step 4: try backend API first.
      const result = await sendChatMessage(content);
      const botMsg: ChatItem = { id: nextId(), role: "assistant", text: result.reply };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      // Fallback keeps chat stable even if API fails.
      const botMsg: ChatItem = {
        id: nextId(),
        role: "assistant",
        text: getLocalBotReply(content),
      };
      setMessages((prev) => [
        ...prev,
        botMsg,
        {
          id: nextId(),
          role: "assistant",
          text: "Something went wrong with live chat. Using local responses.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      void onSend();
    }
  }

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[80]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="pointer-events-auto mb-3 w-[92vw] max-w-sm rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
          >
            {/* Chat header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-emerald-100 p-1.5 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Smart Waste Chatbot
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Online</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close chatbot"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Message list */}
            <div className="max-h-[340px] min-h-[220px] space-y-2 overflow-y-auto p-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                      m.role === "user"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Assistant is typing...
                </div>
              )}
            </div>

            {/* Input area */}
            <div className="border-t border-slate-100 p-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Ask about bins, routes, alerts..."
                  disabled={loading}
                />
                <Button
                  type="button"
                  size="icon"
                  onClick={() => void onSend()}
                  disabled={loading || !text.trim()}
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating launcher button */}
      <div className="pointer-events-auto flex justify-end">
        {!open && unreadHint && (
          <span className="mr-2 hidden rounded-full bg-slate-900 px-2 py-1 text-xs text-white shadow md:inline">
            {unreadHint}
          </span>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-[1.03] hover:bg-emerald-700"
          aria-label="Open Smart Waste chatbot"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}

