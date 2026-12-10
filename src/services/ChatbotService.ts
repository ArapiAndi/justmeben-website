import { wpRestUrl } from "../config/wp";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  relatedLinks?: Array<{ title: string; url: string; context: string }>;
}

interface ChatReply {
  answer: string;
  sources?: Array<{ title: string; url: string }>;
}

// Talks to the WordPress endpoint `jmb/v1/chat` (child theme functions.php): the AI key stays on
// the server, and answers are built only from the site's published posts and pages.
class ChatbotService {
  private history: Array<{ role: "user" | "assistant"; content: string }> = [];
  private messageCounter = 0;

  async sendMessage(userMessage: string, language: string = "en"): Promise<ChatMessage> {
    this.history.push({ role: "user", content: userMessage });

    const response = await fetch(wpRestUrl("jmb/v1/chat"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: this.history.slice(-6), language }),
    });
    const data: ChatReply | null = await response.json().catch(() => null);
    if (!response.ok || typeof data?.answer !== "string") {
      // Drop the unanswered question so it is not resent as context
      this.history.pop();
      throw Object.assign(new Error(`Chatbot request failed (${response.status})`), { status: response.status });
    }

    this.history.push({ role: "assistant", content: data.answer });
    return {
      id: `msg-${++this.messageCounter}`,
      role: "assistant",
      content: data.answer,
      timestamp: Date.now(),
      relatedLinks: (data.sources || []).map((source) => ({ ...source, context: "" })),
    };
  }

  clearHistory() {
    this.history = [];
  }
}

export default ChatbotService;
