"use client";

import React from "react";
import { 
  LayoutDashboard, 
  UploadCloud, 
  BarChart3, 
  FileText, 
  Map, 
  Settings, 
  Layers 
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "upload", label: "Upload Dataset", icon: UploadCloud },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "reports", label: "Reports", icon: FileText },
    { id: "layout", label: "Map Layout", icon: Map },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#e7e3d4] flex flex-col h-full shrink-0 shadow-sm">
      {/* Platform Header */}
      <div className="h-16 border-b border-[#e7e3d4] flex items-center px-6 gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#d4a373] flex items-center justify-center text-white font-bold shadow-md shadow-[#d4a373]/20">
          T
        </div>
        <div>
          <h1 className="font-semibold text-stone-900 tracking-tight leading-none text-base">Terra Analytics</h1>
          <span className="text-[10px] text-stone-500 font-medium tracking-wider uppercase">Enterprise GIS</span>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-[#faedcd] text-[#8c6b4a] shadow-sm shadow-[#faedcd]/40"
                  : "text-stone-600 hover:bg-[#f5f2eb] hover:text-stone-900"
              }`}
            >
              <Icon 
                className={`w-4.5 h-4.5 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? "text-[#d4a373]" : "text-stone-400 group-hover:text-stone-600"
                }`}
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* System Status Summary */}
      <div className="p-4 border-t border-[#e7e3d4] bg-[#fcfaf2]/50">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-stone-700">Storage Usage</span>
        </div>
        <div className="w-full bg-[#e7e3d4] rounded-full h-1.5 overflow-hidden">
          <div className="bg-[#d4a373] h-1.5 rounded-full" style={{ width: "34%" }} />
        </div>
        <div className="flex justify-between items-center mt-1.5 text-[10px] font-medium text-stone-500">
          <span>34.2 GB of 100 GB</span>
          <span className="text-[#d4a373]">34%</span>
        </div>
      </div>
    </aside>
  );
}
