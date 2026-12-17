import React, { useState, useRef, useEffect } from "react";
import api from "../services/api";
import authService from "../services/authService";

const AiAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const isHR = authService.isHR();

  const initialMessage = {
    sender: "ai",
    text: isHR
      ? "Hi HR! I'm your **OnBoardPro AI Copilot**. Ask me to draft welcome emails, generate onboarding checklists, or summarize pending approvals!"
      : "Hi! I'm your **OnBoardPro AI Copilot**. Ask me about your pending tasks, document uploads, or tips for your first week!",
  };

  const [messages, setMessages] = useState([initialMessage]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isExpanded]);

  const quickPrompts = isHR
    ? [
        "📊 What needs my attention today?",
        "✉️ Draft a welcome email for a new developer",
        "✅ Suggest 5 onboarding tasks for a Software Engineer",
        "🎯 Give 3 interview questions for a React developer",
      ]
    : [
        "📋 What are my pending onboarding tasks?",
        "📄 Which documents do I need to upload?",
        "🚀 Give me a 5-day plan for my first week",
        "💡 How do I complete my onboarding faster?",
      ];

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const renderFormattedText = (text) => {
    return text.split("\n").map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <div key={i} className={line.trim() === "" ? "h-2" : "mb-1"}>
          {parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={j} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={j}>{part}</span>
            )
          )}
        </div>
      );
    });
  };

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { sender: "user", text: query }]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", { message: query });
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: res.data?.reply || "No response received." },
      ]);
    } catch (err) {
      const errMsg =
        err?.response?.data?.message ||
        "Sorry, I couldn't connect to the AI assistant right now.";
      setMessages((prev) => [...prev, { sender: "ai", text: errMsg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div
          className={`mb-4 bg-white rounded-2xl shadow-2xl border border-blue-100 flex flex-col overflow-hidden transition-all duration-200 ${
            isExpanded
              ? "w-[92vw] sm:w-[680px] h-[82vh]"
              : "w-[92vw] sm:w-[440px] h-[580px]"
          }`}
        >
          <div className="bg-gradient-to-r from-[#005091] to-[#0073ce] text-white px-5 py-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-lg">
                ✨
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight">
                  OnBoardPro AI Copilot
                </h3>
                <p className="text-xs text-blue-100">
                  {isHR ? "HR Smart Assistant • Live Context" : "Personal Onboarding Guide"}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setMessages([initialMessage])}
                title="Clear Chat"
                className="text-xs bg-white/15 hover:bg-white/25 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                Clear
              </button>
              <button
                onClick={() => setIsExpanded((prev) => !prev)}
                title={isExpanded ? "Shrink Window" : "Expand Window"}
                className="text-xs bg-white/15 hover:bg-white/25 px-2.5 py-1.5 rounded-lg transition-colors hidden sm:inline-block"
              >
                {isExpanded ? "🗗" : "⛶"}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg text-xl font-bold px-2 py-0.5 transition-colors"
                aria-label="Close AI Chat"
              >
                ×
              </button>
            </div>
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50 text-sm">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] px-4 py-3 rounded-2xl leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[#005091] text-white rounded-br-sm shadow-sm"
                      : "bg-white text-gray-800 border border-gray-200 shadow-sm rounded-bl-sm"
                  }`}
                >
                  {renderFormattedText(msg.text)}
                </div>
                {msg.sender === "ai" && idx > 0 && (
                  <button
                    onClick={() => handleCopy(msg.text, idx)}
                    className="mt-1 ml-1 text-[11px] text-gray-500 hover:text-[#005091] flex items-center space-x-1 transition-colors"
                  >
                    {copiedIdx === idx ? "✅ Copied!" : "📋 Copy response"}
                  </button>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-500 border border-gray-200 px-4 py-3 rounded-2xl text-sm flex items-center space-x-2 shadow-sm">
                  <span className="animate-bounce">●</span>
                  <span className="animate-bounce delay-100">●</span>
                  <span className="animate-bounce delay-200">●</span>
                  <span className="text-xs ml-1">Generating insights...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="px-4 py-2.5 bg-white border-t border-gray-100">
            <p className="text-[11px] font-medium text-gray-400 mb-1.5">
              Suggested prompts:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(prompt)}
                  className="text-xs bg-blue-50 text-[#005091] hover:bg-[#005091] hover:text-white border border-blue-100 px-3 py-1.5 rounded-full transition-all duration-150 text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3.5 bg-white border-t border-gray-200 flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI to draft emails, tasks, or policies..."
              className="flex-1 text-sm px-3.5 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#005091]/30 focus:border-[#005091]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-[#005091] text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-blue-800 disabled:opacity-50 transition-colors shadow-sm"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="ml-auto flex items-center space-x-2.5 bg-gradient-to-r from-[#005091] to-[#0073ce] hover:from-blue-800 hover:to-blue-600 text-white px-5 py-3.5 rounded-full shadow-xl transition-all duration-200 hover:scale-105 ring-4 ring-blue-500/20"
      >
        <span className="text-lg">✨</span>
        <span className="text-sm font-bold tracking-wide">
          {isOpen ? "Close Copilot" : "Ask AI Copilot"}
        </span>
      </button>
    </div>
  );
};

export default AiAssistant;
