"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Bot, 
  Send, 
  X, 
  MessageSquare,
  User 
} from "lucide-react";

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hello! I am your Geospatial AI Assistant. You can ask me to toggle layers, highlight features, calculate statistics, or generate PDF reports." }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat history
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userText = inputMessage;
    setMessages(prev => [...prev, { sender: "user", text: userText }]);
    setInputMessage("");

    // Simulate AI tool-calling responses
    setTimeout(() => {
      let aiText = "I understand. I am retrieving features data from the database.";
      
      const lower = userText.toLowerCase();
      if (lower.includes("show buildings") || lower.includes("only buildings")) {
        aiText = "Executing command: Showing Buildings layer. (Action: Layer Manager -> Buildings: Active)";
      } else if (lower.includes("calculate tree area") || lower.includes("tree count")) {
        aiText = "AI Analytics Summary: Total trees detected = 1,482. Canopy coverage = 4,204.6 sq meters (14.2% total study area).";
      } else if (lower.includes("highest building") || lower.includes("maximum height")) {
        aiText = "AI Query: The tallest structure in the DSM is Building #432 with a height of 28.6 meters (located at UTM 43N 643190E, 1432100N).";
      } else if (lower.includes("report")) {
        aiText = "PDF Report successfully created! [Download Report](file:///e:/Terra%20Analytics/exports/report_summary.pdf)";
      }

      setMessages(prev => [...prev, { sender: "ai", text: aiText }]);
    }, 800);
  };

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#d4a373] hover:bg-[#c39262] text-white rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 z-50 border border-white/20"
        title="AI Assistant"
      >
        {isOpen ? <X className="w-6 h-6 animate-spin-once" /> : <MessageSquare className="w-6 h-6" />}
      </button>

      {/* Chat Window Popover */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 h-96 bg-white border border-[#e7e3d4] rounded-2xl shadow-xl z-50 flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="h-12 border-b border-[#e7e3d4] px-4 flex items-center justify-between bg-[#fcfaf2]">
            <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5 uppercase tracking-wider">
              <Bot className="w-4 h-4 text-[#d4a373]" />
              AI GIS Assistant
            </span>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-[#f5f2eb] rounded text-stone-500 hover:text-stone-800 transition-all"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Messages History */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2 text-xs bg-[#fcfaf2]/10 select-text">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex gap-2 items-start ${m.sender === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  m.sender === "ai" ? "bg-[#faedcd] text-[#8c6b4a]" : "bg-stone-200 text-stone-600"
                }`}>
                  {m.sender === "ai" ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                </div>
                <div className={`p-2.5 rounded-xl max-w-[80%] leading-normal font-semibold ${
                  m.sender === "ai" ? "bg-white border border-[#e7e3d4] text-stone-800" : "bg-[#d4a373] text-white"
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input Footer */}
          <form onSubmit={handleSendChat} className="p-2.5 border-t border-[#e7e3d4] bg-white flex gap-2">
            <input 
              type="text" 
              placeholder="Ask AI e.g. 'show buildings'..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 bg-[#fcfaf2] border border-[#e7e3d4] rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#d4a373] text-stone-800 placeholder-stone-400 font-medium"
            />
            <button type="submit" className="p-2 bg-[#d4a373] hover:bg-[#c39262] text-white rounded-lg transition-all active:scale-95">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
