"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Terminal, 
  Send, 
  Bot, 
  User, 
  Cpu, 
  HardDrive 
} from "lucide-react";

export default function BottomPanel() {
  const [logs, setLogs] = useState<string[]>([
    "[11:15:20] INFO: Initializing dataset alignment service...",
    "[11:15:22] INFO: Validating LAS point cloud header metadata.",
    "[11:15:23] SUCCESS: CRS matching verified (UTM Zone 43N / EPSG:32643).",
    "[11:15:25] INFO: Beginning ground filtering extraction pipelines (Celery task id: 8d2c-9a4f)...",
    "[11:15:28] INFO: Terrain ground registration completed successfully.",
  ]);

  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hello! I am your Geospatial AI Assistant. You can ask me to toggle layers, highlight features, calculate statistics, or generate PDF reports." }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Handle Chat Input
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
        aiText = "Initializing Report Generator... PDF Report successfully created! [Download Report Layout](file:///e:/Terra%20Analytics/exports/report_summary.pdf)";
      }

      setMessages(prev => [...prev, { sender: "ai", text: aiText }]);
      
      // Also add a new line in logs simulating AI process execution
      setLogs(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] AI_AGENT: Executed query: "${userText}" -> Status: Success`
      ]);
    }, 800);
  };

  return (
    <footer className="h-64 bg-white border-t border-[#e7e3d4] flex z-10 shrink-0 shadow-md">
      {/* 1. Log Console (Left) */}
      <div className="flex-1 border-r border-[#e7e3d4] flex flex-col min-w-0">
        <div className="h-10 border-b border-[#e7e3d4] px-4 flex items-center justify-between bg-[#fcfaf2]">
          <span className="text-[10px] font-bold text-stone-700 flex items-center gap-1.5 uppercase tracking-wider">
            <Terminal className="w-3.5 h-3.5 text-[#d4a373]" />
            Processing Logs
          </span>
          <div className="flex gap-4 text-[9px] font-semibold text-stone-500">
            <span className="flex items-center gap-1"><Cpu className="w-3 h-3 text-emerald-500" /> CPU: 12%</span>
            <span className="flex items-center gap-1"><HardDrive className="w-3 h-3 text-amber-500" /> RAM: 1.8GB / 8GB</span>
          </div>
        </div>
        <div className="flex-1 p-3 bg-stone-900 overflow-y-auto font-mono text-[10px] leading-relaxed text-stone-300 space-y-1 select-text">
          {logs.map((log, index) => (
            <div key={index} className={
              log.includes("SUCCESS") ? "text-emerald-400 font-bold" :
              log.includes("AI_AGENT") ? "text-amber-300 font-bold" :
              "text-stone-300"
            }>
              {log}
            </div>
          ))}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* 2. AI Chat Panel (Right) */}
      <div className="w-96 flex flex-col bg-[#fcfaf2]/35">
        <div className="h-10 border-b border-[#e7e3d4] px-4 flex items-center bg-[#fcfaf2]">
          <span className="text-[10px] font-bold text-stone-700 flex items-center gap-1.5 uppercase tracking-wider">
            <Bot className="w-3.5 h-3.5 text-[#d4a373]" />
            AI Assistant (RAG Tool-Calling)
          </span>
        </div>
        
        {/* Messages History */}
        <div className="flex-1 p-3 overflow-y-auto space-y-2 text-xs">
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
        </div>

        {/* Input area */}
        <form onSubmit={handleSendChat} className="p-2.5 border-t border-[#e7e3d4] bg-white flex gap-2">
          <input 
            type="text" 
            placeholder="Ask AI e.g., 'show buildings' or 'only roads'..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            className="flex-1 bg-[#fcfaf2] border border-[#e7e3d4] rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#d4a373] text-stone-800 placeholder-stone-400"
          />
          <button type="submit" className="p-2 bg-[#d4a373] hover:bg-[#c39262] text-white rounded-lg transition-all active:scale-95">
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </footer>
  );
}
