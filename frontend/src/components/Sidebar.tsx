"use client";

import React from "react";
import { 
  LayoutDashboard, 
  UploadCloud, 
  BarChart3, 
  FileText, 
  Map, 
  Settings,
  HardDrive 
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "upload", label: "Upload", icon: UploadCloud },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "reports", label: "Reports", icon: FileText },
    { id: "layout", label: "Layout", icon: Map },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className="w-20 bg-white border-r border-[#e7e3d4] flex flex-col h-full shrink-0 shadow-sm items-center py-4 justify-between">
      {/* Platform Logo */}
      <div className="flex flex-col items-center gap-1">
        <div className="w-10 h-10 rounded-xl bg-[#d4a373] flex items-center justify-center text-white font-extrabold shadow-md shadow-[#d4a373]/25 text-lg">
          T
        </div>
        <span className="text-[8px] text-[#d4a373] font-bold tracking-wider uppercase mt-1">TERRA</span>
      </div>

      {/* Nav List - Centered */}
      <nav className="flex-1 flex flex-col justify-center gap-3 w-full px-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex flex-col items-center justify-center py-2.5 rounded-xl transition-all duration-200 group relative ${
                isActive
                  ? "bg-[#faedcd] text-[#8c6b4a]"
                  : "text-stone-500 hover:bg-[#f5f2eb] hover:text-stone-900"
              }`}
              title={item.label}
            >
              <Icon 
                className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? "text-[#d4a373]" : "text-stone-400 group-hover:text-stone-600"
                }`}
              />
              <span className="text-[9px] font-bold mt-1 text-center truncate w-full max-w-[64px]">
                {item.label}
              </span>
              
              {/* Active Indicator Bar */}
              {isActive && (
                <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-[#d4a373] rounded-r-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Storage Indicator Button at bottom */}
      <div className="w-full px-2 flex flex-col items-center gap-2">
        <div 
          className="w-10 h-10 rounded-xl bg-[#fcfaf2] border border-[#e7e3d4] flex items-center justify-center text-stone-500 hover:text-[#d4a373] cursor-pointer group transition-all"
          title="Storage: 34.2 GB of 100 GB used"
        >
          <HardDrive className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
        </div>
      </div>
    </aside>
  );
}
