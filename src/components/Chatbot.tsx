import React, { useState, useEffect, useRef } from "react";
import { X, Send, ArrowRight } from "lucide-react";
import avatarUrl from "../assets/chatbot-avatar.jpg";
import ChatbotService, { ChatMessage as IChatMessage } from "../services/ChatbotService";
import { useLanguage } from "../context/LanguageContext";
import { useApp } from "../context/AppContext";
import { translations } from "../locales/translations";

export const Chatbot: React.FC = () => {
  const { language, t: translate } = useLanguage();
  const { openContactModal } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<IChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatbotService] = useState(() => new ChatbotService());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Scroll the message list (not the page): to the bottom for the question and the typing dots,
  // but to the START of a new answer, so it is read from the top instead of from its last line
  useEffect(() => {
    const list = messagesEndRef.current?.parentElement;
    if (!list) return;
    const last = messages[messages.length - 1];
    if (!isLoading && last?.role === "assistant" && last.id !== "welcome") {
      const el = list.querySelector<HTMLElement>(`[data-msg-id="${last.id}"]`);
      if (el) {
        list.scrollTo({ top: el.offsetTop - list.offsetTop - 12, behavior: "smooth" });
        return;
      }
    }
    list.scrollTop = list.scrollHeight;
  }, [messages, isLoading, isOpen]);

  // On phones the chat is a full-screen sheet: keep the page behind it from scrolling
  useEffect(() => {
    if (!isOpen || !window.matchMedia("(max-width: 639px)").matches) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    document.body.classList.toggle("jmb-chat-open", isOpen);
    return () => document.body.classList.remove("jmb-chat-open");
  }, [isOpen]);

  // Textarea grows with the text, up to ~5 lines
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [inputValue, isOpen]);

  // Focus input when opening and show welcome on first open
  useEffect(() => {
    if (isOpen) {
      // Not on touch screens: focusing would open the keyboard over the welcome message
      if (inputRef.current && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        inputRef.current.focus();
      }
      // Add welcome message on first open if not already there
      if (messages.length === 0) {
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            content: welcomeMessage,
            timestamp: Date.now(),
          },
        ]);
      }
    }
  }, [isOpen]);

  const sendText = async (raw: string) => {
    const text = raw.trim();
    if (!text || isLoading) return;

    const userMessage: IChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const assistantMessage = await chatbotService.sendMessage(text, language);
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chatbot error:", error);
      const strings = translations[language as keyof typeof translations]?.chatbot || translations.en.chatbot;
      // 429: too many questions in the last hour (or the daily cap): say so instead of a generic error
      const errorText = (error as { status?: number })?.status === 429 ? strings.rateLimited : strings.error;
      const errorMessage: IChatMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content: errorText,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Site language changed before the first question: show the welcome in the new language
  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === "welcome" ? [{ ...prev[0], content: welcomeMessage }] : prev
    );
  }, [language]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    sendText(inputValue);
  };

  // Enter sends, Shift+Enter adds a new line (not while an IME is composing)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendText(inputValue);
    }
  };

  const handleClearHistory = () => {
    setMessages([]);
    chatbotService.clearHistory();
  };

  const t = translations[language as keyof typeof translations]?.chatbot || translations.en.chatbot;
  const welcomeMessage = t.welcome;

  // Minimal markdown for assistant replies: **bold**, *italic*, links, bullet lists
  const renderInline = (text: string, keyPrefix: string): React.ReactNode[] => {
    const nodes: React.ReactNode[] = [];
    const pattern =
      /\*\*([^*]+)\*\*|\*([^*\n]+)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<]*[^\s<.,;:!?)])|\[([^\]]+)\]\(#contact\)/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      if (match.index > last) nodes.push(text.slice(last, match.index));
      const key = `${keyPrefix}-${match.index}`;
      if (match[6]) {
        // Judith's link to the contact form
        nodes.push(
          <button
            key={key}
            type="button"
            onClick={openContactModal}
            className="inline-flex items-center gap-1.5 mt-1 px-3.5 py-1.5 rounded-full bg-[#2596be] text-white text-sm font-semibold hover:bg-[#1d7b9c] transition-colors"
          >
            {match[6]}
            <ArrowRight className="w-4 h-4" />
          </button>
        );
      } else if (match[1]) {
        nodes.push(<strong key={key} className="font-semibold">{match[1]}</strong>);
      } else if (match[2]) {
        nodes.push(<em key={key}>{match[2]}</em>);
      } else {
        const href = match[4] || match[5];
        nodes.push(
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className={`underline underline-offset-2 text-[#1d7b9c] ${match[3] ? "break-words" : "break-all"}`}>
            {match[3] || href}
          </a>
        );
      }
      last = match.index + match[0].length;
    }
    if (last < text.length) nodes.push(text.slice(last));
    return nodes;
  };

  const renderRichText = (content: string): React.ReactNode => {
    const blocks: React.ReactNode[] = [];
    let bullets: string[] = [];
    const flushBullets = () => {
      if (bullets.length === 0) return;
      const items = bullets;
      bullets = [];
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="list-disc ps-5 space-y-1">
          {items.map((item, i) => (
            <li key={i}>{renderInline(item, `li-${blocks.length}-${i}`)}</li>
          ))}
        </ul>
      );
    };
    content.split("\n").forEach((line, i) => {
      const bullet = line.match(/^\s*(?:[-•]|\*(?!\*))\s+(.*)$/);
      if (bullet) {
        bullets.push(bullet[1]);
        return;
      }
      flushBullets();
      if (line.trim()) blocks.push(<p key={`p-${i}`}>{renderInline(line, `p-${i}`)}</p>);
    });
    flushBullets();
    return blocks;
  };

  return (
    <>
      {/* Floating Button: the assistant's photo (hidden behind the full-screen sheet on phones) */}
      <button
        id="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 w-16 h-16 rounded-full p-[3px] bg-gradient-to-br from-[#63cbf0] to-[#2596be] shadow-xl shadow-[#2596be]/30 hover:scale-105 transition-transform duration-300 items-center justify-center group ${
          isOpen ? "hidden sm:flex" : "flex"
        }`}
        aria-label={t.title}
        aria-expanded={isOpen}
      >
        {!isOpen && <span className="absolute inset-0 rounded-full bg-[#2596be]/40 animate-ping [animation-duration:2.5s] motion-reduce:hidden" />}
        <span className="relative w-full h-full rounded-full overflow-hidden bg-[#121316] flex items-center justify-center">
          {isOpen ? <X className="w-6 h-6 text-white" /> : <img src={avatarUrl} alt="" className="w-full h-full object-cover" />}
        </span>
        {!isOpen && <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />}
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-white text-[#121316] px-3 py-2 rounded-lg text-sm whitespace-nowrap shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:block">
          {t.title}
        </span>
      </button>

      {/* Chat Window: full-screen sheet on phones, floating panel from the sm breakpoint */}
      {isOpen && (
        <div
          id="chatbot-panel"
          data-lenis-prevent
          role="dialog"
          aria-label={t.title}
          className="fixed z-[105] inset-0 h-[100dvh] sm:inset-auto sm:bottom-24 sm:right-6 sm:w-96 sm:h-[600px] sm:max-h-[80vh] sm:rounded-2xl bg-white shadow-2xl flex flex-col sm:border border-neutral-200 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#121316] to-[#2a2a2f] text-white px-4 sm:px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 flex justify-between items-center gap-3 shrink-0">
            <div className="min-w-0">
              <h3 className="font-semibold text-base sm:text-lg leading-tight truncate">{t.title}</h3>
              <p className="flex items-center gap-1.5 text-xs sm:text-sm text-neutral-300 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="truncate">{t.subtitle}</span>
              </p>
            </div>
            <button
              id="chatbot-close"
              onClick={() => setIsOpen(false)}
              className="shrink-0 w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              aria-label={translate('contactForm.closeBtn')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Container */}
          <div id="chatbot-messages" className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-4 bg-neutral-50">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center px-4">
                <div>
                  <img src={avatarUrl} alt="" className="w-14 h-14 rounded-full object-cover mx-auto mb-3" />
                  <p className="text-neutral-500 text-sm">{t.startConversation}</p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} data-msg-id={msg.id} className={`flex items-start gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <img src={avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5" />
                  )}
                  <div
                    className={`max-w-[82%] px-4 py-3 rounded-2xl ${
                      msg.role === "user"
                        ? "bg-[#121316] text-white rounded-br-sm"
                        : "bg-white border border-neutral-200 text-[#121316] rounded-tl-sm"
                    }`}
                  >
                    <div className="text-[15px] sm:text-sm leading-relaxed space-y-2 break-words whitespace-pre-wrap">{renderRichText(msg.content)}</div>
                    {msg.relatedLinks && msg.relatedLinks.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-current/20 space-y-2">
                        {msg.relatedLinks.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.url}
                            className={`block text-xs font-medium transition-colors ${
                              msg.role === "user"
                                ? "text-blue-300 hover:text-blue-100"
                                : "text-blue-600 hover:text-blue-800"
                            }`}
                          >
                            → {link.title}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {/* Suggested questions under the welcome message */}
            {messages.length === 1 && !isLoading && (
              <div className="flex flex-wrap gap-2 ps-9">
                {(t.suggestions || []).map((q: string) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendText(q)}
                    className="px-3.5 py-2 rounded-full border border-[#2596be]/40 bg-white text-[#155e78] text-sm hover:bg-[#2596be] hover:text-white hover:border-[#2596be] transition-colors text-start"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="flex items-end gap-2 justify-start" role="status" aria-label={t.thinking}>
                <img src={avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover shrink-0 mb-0.5" />
                <div className="bg-white border border-neutral-200 px-4 py-3.5 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-2 h-2 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="shrink-0 border-t border-neutral-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2">
            <form onSubmit={handleSendMessage} className="flex items-end gap-2">
              {/* 16px text on phones: smaller text makes iOS zoom the page on focus */}
              <textarea
                ref={inputRef}
                id="chatbot-input"
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.placeholder}
                aria-label={t.placeholder}
                maxLength={1000}
                enterKeyHint="send"
                className="flex-1 min-w-0 resize-none px-4 py-3 bg-neutral-100 rounded-3xl text-base sm:text-sm leading-snug text-[#121316] placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2596be] transition-colors"
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="shrink-0 w-12 h-12 bg-[#2596be] text-white rounded-full hover:bg-[#1d7b9c] transition-colors disabled:bg-neutral-300 disabled:cursor-not-allowed flex items-center justify-center"
                aria-label={translate('contactForm.submitBtn')}
              >
                <Send className="w-5 h-5 rtl:-scale-x-100" />
              </button>
            </form>
            <div className="flex items-center justify-between gap-3 text-xs">
              <button
                type="button"
                onClick={openContactModal}
                className="text-[#1d7b9c] hover:text-[#155e78] font-semibold underline underline-offset-2 transition-colors"
              >
                {t.contactTeam}
              </button>
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="shrink-0 text-neutral-500 hover:text-neutral-800 underline underline-offset-2 transition-colors"
                >
                  {t.clearHistory}
                </button>
              )}
            </div>
            <p className="text-[11px] leading-snug text-neutral-500">
              {t.disclaimer} <span className="text-neutral-400">· {t.poweredBy}</span>
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
