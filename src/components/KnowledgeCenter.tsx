import { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { TRANSLATIONS, Language } from "../utils/translations";
import { 
  BookOpen, 
  Send, 
  Sparkles, 
  Scale, 
  ShieldAlert, 
  HelpCircle, 
  MessageSquare,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  FileText
} from "lucide-react";
import { motion } from "motion/react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

const QUICK_KNOWLEDGE_TEMPLATES = [
  {
    title: "How to file an RTI?",
    prompt: "Give me the detailed step-by-step process of filing a Right to Information (RTI) application in India.",
    category: "RTI",
    icon: "📜"
  },
  {
    title: "Loudspeaker Noise Laws",
    prompt: "What are the legal regulations regarding late-night loudspeaker sound and playing high-decibel music past midnight in residential areas?",
    category: "Environment",
    icon: "🔊"
  },
  {
    title: "Consumer Dispute Steps",
    prompt: "My online purchase turned out to be defective and the merchant is refusing a refund. What are my consumer rights and how do I file a case?",
    category: "Consumer",
    icon: "🛍️"
  },
  {
    title: "UPI Bank Fraud Security",
    prompt: "I fell victim to a UPI fraud call and funds were debited from my account. What immediate steps should I take and what laws protect me?",
    category: "Cyber Security",
    icon: "💸"
  }
];

interface KnowledgeCenterProps {
  language: Language;
  theme: "slate" | "emerald";
  user?: any;
}

export default function KnowledgeCenter({ language, theme, user }: KnowledgeCenterProps) {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-msg",
      role: "model",
      text: `### Welcome to CivicAI Legal & Civic Knowledge Assistant! 👋\nI am specialized in administrative laws, citizen rights, consumer disputes, cyber crimes, and RTI acts. \n\nYou can ask me questions about public-policy procedures or select one of the quick templates below to explore!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim()) return;

    if (!customText) setInput("");

    // Add user message
    const userMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    const requestPayload = { 
      message: textToSend, 
      history: messages.map(m => ({
        role: m.role,
        text: m.text
      })),
      userName: user?.displayName || "Shivam"
    };

    // Debug Log Step 11: Frontend request payload
    console.log("[DEBUG Frontend] Request Payload to /api/chat:", JSON.stringify(requestPayload, null, 2));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload)
      });

      // Debug Log Step 11: Raw response status
      console.log("[DEBUG Frontend] Raw HTTP Response Status:", response.status);

      if (!response.ok) {
        throw new Error(`Failed to get response from CivicAI assistant. Status: ${response.status}`);
      }

      const data = await response.json();
      
      // Debug Log Step 11: Frontend parsed response
      console.log("[DEBUG Frontend] Parsed JSON Response Data:", JSON.stringify(data, null, 2));

      // Step 4: Extract correct property
      const textResponse = data.data?.message || data.text || data.message || data.reply || "Sorry, I couldn't process your request right now.";

      // Debug Log Step 11: Render output
      console.log("[DEBUG Frontend] Text response selected for rendering:", textResponse);

      const modelMsg: ChatMessage = {
        id: "msg-" + (Date.now() + 1),
        role: "model",
        text: textResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error("[DEBUG Frontend] Chat assistant communication error:", error);
      const errorMsg: ChatMessage = {
        id: "msg-err",
        role: "model",
        text: "Sorry, I couldn't process your request right now.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const primaryBtn = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700";
  const primaryText = theme === "emerald" ? "text-emerald-600" : "text-blue-600";
  const primaryBg = theme === "emerald" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-blue-50 text-blue-700 border-blue-100";

  return (
    <div className="space-y-6 animate-fadeIn" id="knowledge-center-page">
      {/* Header Panel */}
      <div>
        <h2 className="text-2xl font-display font-bold text-slate-800 flex items-center gap-2">
          <BookOpen className={`w-6 h-6 ${primaryText}`} /> {language === "english" ? "Civic Knowledge Center & AI Chat" : "नागरिक ज्ञान केंद्र और एआई चैट"}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {t.knowledgeDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left side: Guide Articles templates (Col span 1) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-4 rounded-xl border border-slate-200/60 bg-white shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-indigo-600" /> {language === "english" ? "Common Citizen Guides" : "सामान्य नागरिक गाइड"}
            </h3>
            <p className="text-[11px] text-slate-500 leading-normal">
              Click any typical regulatory inquiry below to let our AI summarize legal standing, acts, and procedural actions:
            </p>

            <div className="space-y-2 pt-2">
              {QUICK_KNOWLEDGE_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.title}
                  onClick={() => handleSendMessage(tmpl.prompt)}
                  disabled={loading}
                  className="w-full text-left p-3 rounded-lg border border-slate-150 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/20 hover:shadow-sm active:scale-95 transition-all flex gap-2 group disabled:opacity-50 cursor-pointer"
                >
                  <span className="text-lg bg-white p-1 rounded border shadow-sm group-hover:bg-blue-50">
                    {tmpl.icon}
                  </span>
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-slate-700 group-hover:text-blue-600 transition-colors">
                      {tmpl.title}
                    </h5>
                    <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                      {tmpl.category}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200/60 bg-blue-50/10 shadow-sm space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
              <AlertCircle className="w-4 h-4 text-blue-600" /> {language === "english" ? "Administrative Helpline Codes" : "प्रशासनिक हेल्पलाइन नंबर"}
            </h4>
            <div className="space-y-2 text-xs">
              {[
                { code: "112", desc: "All-in-One Emergency National Helpline" },
                { code: "1930", desc: "National Cyber Fraud Helpline Desk" },
                { code: "1915", desc: "National Consumer Helpline Commission" },
                { code: "1091", desc: "Women Emergency Safety Helpline Lines" }
              ].map(help => (
                <div key={help.code} className="p-2.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-slate-800 block">{help.code}</span>
                    <span className="text-[10px] text-slate-400 font-medium block truncate">{help.desc}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right side: Chat Window (Col span 3) */}
        <div className="lg:col-span-3 p-5 rounded-2xl border border-slate-200/60 bg-white shadow-sm h-[580px] flex flex-col justify-between">
          {/* Messages view */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0 py-2">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  {/* Avatar bubble */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                    isUser ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 border"
                  }`}>
                    {isUser ? "USER" : "AI"}
                  </div>

                  {/* Message body */}
                  <div className="space-y-1">
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                      isUser 
                        ? `${primaryBtn} text-white rounded-tr-none` 
                        : "bg-slate-50 text-slate-800 rounded-tl-none border border-slate-150"
                    }`}>
                      <div className="whitespace-pre-wrap font-sans">
                        <Markdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            h1: ({ children }) => <h1 className="text-sm font-bold mt-3 mb-1.5 text-slate-900 border-b pb-0.5 border-slate-200">{children}</h1>,
                            h2: ({ children }) => <h2 className="text-xs font-bold mt-2.5 mb-1 text-slate-800">{children}</h2>,
                            h3: ({ children }) => <h3 className="text-xs font-bold mt-2 mb-1 text-slate-800">{children}</h3>,
                            p: ({ children }) => <p className="mb-2 leading-relaxed text-slate-700 text-xs">{children}</p>,
                            ul: ({ children }) => <ul className="list-disc pl-4 mb-2.5 space-y-1 text-slate-700 text-xs">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal pl-4 mb-2.5 space-y-1 text-slate-700 text-xs">{children}</ol>,
                            li: ({ children }) => <li className="mb-0.5 text-xs">{children}</li>,
                            blockquote: ({ children }) => <blockquote className="border-l-4 border-slate-300 pl-3 italic text-slate-500 my-2 text-xs bg-slate-100/50 py-1 rounded">{children}</blockquote>,
                            code: ({ children }) => <code className="bg-slate-100 font-mono text-[10px] px-1 py-0.5 rounded text-red-600">{children}</code>,
                            a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{children}</a>,
                            table: ({ children }) => <div className="overflow-x-auto my-2.5"><table className="min-w-full divide-y divide-slate-200 border border-slate-200 rounded-lg text-[11px] bg-white">{children}</table></div>,
                            thead: ({ children }) => <thead className="bg-slate-50">{children}</thead>,
                            tbody: ({ children }) => <tbody className="divide-y divide-slate-200">{children}</tbody>,
                            tr: ({ children }) => <tr>{children}</tr>,
                            th: ({ children }) => <th className="px-2.5 py-1.5 text-left font-bold text-slate-700 border-b border-slate-250 bg-slate-100/60">{children}</th>,
                            td: ({ children }) => <td className="px-2.5 py-1.5 text-slate-600 border-r border-slate-150 last:border-r-0">{children}</td>,
                          }}
                        >
                          {msg.text}
                        </Markdown>
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono text-slate-400 block ${isUser ? "text-right" : "text-left"}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-3 max-w-[85%] mr-auto items-start w-full animate-pulse" id="knowledge-loading-skeleton">
                <div className="w-8 h-8 rounded-xl bg-slate-200 border border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-400">
                  AI
                </div>
                <div className="flex-1 space-y-2.5 p-4 bg-slate-50/80 rounded-2xl rounded-tl-none border border-slate-150 w-full">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-bounce" style={{ animationDuration: '2s' }} />
                    <span className="text-[10px] font-bold text-slate-400 font-sans uppercase tracking-wider">CivicAI Advisor Thinking</span>
                    {/* Bouncing dots typing animation (Step 5) */}
                    <div className="flex gap-1 items-center ml-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                  <div className="h-3 bg-slate-200 rounded-md w-4/5"></div>
                  <div className="h-3 bg-slate-200 rounded-md w-11/12"></div>
                  <div className="h-3 bg-slate-200 rounded-md w-2/3"></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat input form */}
          <div className="pt-4 border-t border-slate-100 flex gap-2 items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !loading && handleSendMessage()}
              placeholder="Ask me any question... (e.g., How long does PWD have to fix road potholes?)"
              className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-blue-500 bg-slate-50/50"
              id="chat-input"
              disabled={loading}
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={loading || !input.trim()}
              className={`p-2.5 rounded-xl ${primaryBtn} text-white transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer`}
              id="chat-send-btn"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
