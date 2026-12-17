import React, { useState, useRef, useEffect } from "react";
import api from "../services/api";
import authService from "../services/authService";

const AiAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const isHR = authService.isHR();

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: isHR
        ? "Hi HR! I can help you draft welcome emails, generate role-specific onboarding tasks, or summarize pending approvals."
        : "Hi! I'm your OnBoardPro AI Copilot. Ask me about your pending tasks, document uploads, or onboarding steps!",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const quickPrompts = isHR
    ? [
        "What needs my attention today?",
        "Draft a welcome email for a new developer",
        "Suggest 5 onboarding tasks for a Software Engineer",
      ]
    : [
        "What are my pending onboarding tasks?",
        "Which documents do I need to upload?",
        "Give me tips for my first week",
      ];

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
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#005091] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-lg">✨</span>
              <div>
                <h3 className="text-sm font-semibold">OnBoardPro AI Copilot</h3>
                <p className="text-[11px] text-blue-100">
                  {isHR ? "HR Assistant" : "Onboarding Guide"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-blue-200 text-lg font-bold px-1"
              aria-label="Close AI Chat"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div className="p-3 h-72 overflow-y-auto space-y-2.5 bg-gray-50 text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] px-3 py-2 rounded-xl whitespace-pre-line leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[#005091] text-white rounded-br-none"
                      : "bg-white text-gray-800 border border-gray-200 shadow-sm rounded-bl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-500 border border-gray-200 px-3 py-2 rounded-xl text-xs animate-pulse">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-white border-t border-gray-100 flex flex-wrap gap-1.5">
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(prompt)}
                className="text-[11px] bg-blue-50 text-[#005091] hover:bg-blue-100 px-2 py-1 rounded-full transition-colors text-left"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-gray-200 flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI anything..."
              className="flex-1 text-xs p-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#005091]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-[#005091] text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-blue-800 disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="ml-auto flex items-center space-x-2 bg-[#005091] hover:bg-blue-800 text-white px-4 py-3 rounded-full shadow-lg transition-transform hover:scale-105"
      >
        <span>✨</span>
        <span className="text-xs font-semibold">
          {isOpen ? "Close AI" : "AI Copilot"}
        </span>
      </button>
    </div>
  );
};

export default AiAssistant;
