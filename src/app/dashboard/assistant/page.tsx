"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button, Spinner, Badge } from "@/components/ui/Misc";
import { TextArea } from "@/components/ui/Field";
import Link from "next/link";

type Conversation = { id: number; title: string; createdAt: string };
type Message = { id: number; role: "user" | "assistant" | "system"; content: string; createdAt: string };

const SUGGESTED_QUESTIONS = [
  "بهترین ستاپ معاملاتی من از نظر نرخ برد کدام است؟",
  "چه اشتباهی بیشترین ضرر را به من زده؟",
  "در چه ساعت و سشنی بهترین عملکرد را دارم؟",
  "الگوهای پنهان رفتاری من چیست؟",
  "چه زمانی باید کمتر معامله کنم؟",
];

export default function AssistantPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingConvo, setLoadingConvo] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  async function loadConversations() {
    const res = await fetch("/api/ai/conversations");
    const data = await res.json();
    setConversations(data.conversations || []);
  }

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (activeId === null) {
      setMessages([]);
      return;
    }
    setLoadingConvo(true);
    fetch(`/api/ai/conversations/${activeId}`)
      .then((r) => r.json())
      .then((d) => setMessages(d.messages || []))
      .finally(() => setLoadingConvo(false));
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content || sending) return;
    setInput("");
    setSending(true);

    const optimisticUser: Message = { id: Date.now(), role: "user", content, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, optimisticUser]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId, message: content }),
      });
      const data = await res.json();

      if (activeId === null && data.conversationId) {
        setActiveId(data.conversationId);
        loadConversations();
      }

      if (data.error) {
        setMessages((m) => [...m, { id: Date.now() + 1, role: "assistant", content: `⚠️ ${data.error}`, createdAt: new Date().toISOString() }]);
      } else {
        setMessages((m) => [...m, { id: Date.now() + 1, role: "assistant", content: data.reply, createdAt: new Date().toISOString() }]);
      }
    } catch {
      setMessages((m) => [...m, { id: Date.now() + 1, role: "assistant", content: "⚠️ خطا در برقراری ارتباط با سرور.", createdAt: new Date().toISOString() }]);
    } finally {
      setSending(false);
    }
  }

  async function newConversation() {
    setActiveId(null);
    setMessages([]);
  }

  async function deleteConversation(id: number) {
    if (!confirm("این گفتگو حذف شود؟")) return;
    await fetch(`/api/ai/conversations/${id}`, { method: "DELETE" });
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
    loadConversations();
  }

  return (
    <div className="flex h-[calc(100vh-6rem)] flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">دستیار هوش مصنوعی معاملاتی</h1>
          <p className="mt-1 text-sm text-slate-500">تحلیل‌گر اختصاصی معاملات شما — محلی (LM Studio / Ollama) یا ابری رایگان</p>
        </div>
        <Link href="/dashboard/settings" className="text-xs text-emerald-400 hover:text-emerald-300">
          ⚙️ تنظیمات مدل هوش مصنوعی
        </Link>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[260px_1fr]">
        <Card className="flex min-h-0 flex-col !p-3">
          <Button className="mb-3 w-full" onClick={newConversation}>
            ➕ گفتگوی جدید
          </Button>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {conversations.length === 0 ? (
              <p className="p-3 text-center text-xs text-slate-500">هنوز گفتگویی ثبت نشده</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {conversations.map((c) => (
                  <li key={c.id} className="group flex items-center gap-1">
                    <button
                      onClick={() => setActiveId(c.id)}
                      className={`flex-1 truncate rounded-lg px-3 py-2 text-right text-sm transition ${
                        activeId === c.id ? "bg-emerald-500/15 text-emerald-300" : "text-slate-400 hover:bg-[#1a2233] hover:text-slate-200"
                      }`}
                    >
                      {c.title}
                    </button>
                    <button
                      onClick={() => deleteConversation(c.id)}
                      className="hidden shrink-0 rounded-lg px-2 py-1 text-xs text-rose-400 hover:bg-rose-500/10 group-hover:block"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card className="flex min-h-0 flex-col !p-0">
          <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin p-5">
            {loadingConvo ? (
              <div className="flex h-full items-center justify-center text-slate-500">
                <Spinner className="h-6 w-6" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <div className="text-4xl">🤖</div>
                <p className="max-w-sm text-sm text-slate-500">
                  از دستیار هوش مصنوعی درباره الگوهای معاملاتی، نقاط قوت و ضعف، و اشتباهات تکرارشونده خود سوال بپرسید. تحلیل کاملا بر اساس داده‌های ثبت‌شده شما انجام می‌شود.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-[var(--border-subtle)] bg-[#0f1522] px-3 py-1.5 text-xs text-slate-400 transition hover:border-emerald-500/50 hover:text-emerald-300"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {messages.map((m) => (
                  <ChatBubble key={m.id} message={m} />
                ))}
                {sending ? (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Spinner className="h-4 w-4" /> در حال فکر کردن...
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-end gap-2 border-t border-[var(--border-subtle)] p-4"
          >
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="سوال خود را درباره معاملات ثبت‌شده بپرسید..."
              className="min-h-[52px] flex-1"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
            <Button type="submit" disabled={sending || !input.trim()}>
              ارسال
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function ChatBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 whitespace-pre-wrap ${isUser ? "bg-[#1a2233] text-slate-200" : "bg-emerald-500/10 text-slate-200 border border-emerald-500/20"}`}>
        {!isUser ? <Badge>دستیار هوش مصنوعی</Badge> : null}
        <div className={!isUser ? "mt-2" : ""}>{message.content}</div>
      </div>
    </div>
  );
}
