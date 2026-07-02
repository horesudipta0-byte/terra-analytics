"use client";

import React, { useState } from "react";
import { 
  Box, 
  Eye, 
  Maximize2, 
  Sliders, 
  Settings2,
  GitCommit,
  RefreshCw,
  Compass,
  LayoutGrid
} from "lucide-react";

export default function PointCloudViewer() {
  const [renderMode, setRenderMode] = useState("rgb"); // rgb, intensity, classification, elevation
  const [pointSize, setPointSize] = useState(2);
  const [pointBudget, setPointBudget] = useState(5.0); // Millions
  const [clipMode, setClipMode] = useState(false);

  return (
    <div className="flex-1 bg-white border-l border-[#e7e3d4] flex flex-col h-full shadow-sm overflow-hidden min-w-0">
      {/* Header */}
      <div className="h-16 border-b border-[#e7e3d4] flex items-center justify-between px-6 bg-[#fcfaf2] shrink-0">
        <div className="flex items-center gap-2">
          <Box className="w-5 h-5 text-[#d4a373]" />
          <div>
            <h2 className="font-bold text-stone-800 text-sm">3D Point Cloud</h2>
            <span className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">LiDAR Engine</span>
          </div>
        </div>
        <button className="p-1.5 hover:bg-[#f5f2eb] rounded-lg text-stone-500 hover:text-stone-800 transition-all">
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* 3D Visualizer Simulation Box */}
      <div className="h-64 bg-stone-950 relative flex items-center justify-center overflow-hidden border-b border-[#e7e3d4]">
        {/* Mock Point Cloud Visualization */}
        <div className="absolute inset-0 opacity-80 pointer-events-none select-none">
          <div className="absolute inset-0 bg-[radial-gradient(#faedcd_1.2px,transparent_1.2px)] [background-size:16px_16px] opacity-15" />
          
          {/* Dynamic 3D simulated point cloud elements */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 320 256">
              {/* Ground Points Grid */}
              <path d="M 40 180 Q 160 200 280 180" stroke="#78716c" strokeWidth="1" strokeDasharray="2 3" opacity="0.3" />
              <path d="M 50 160 Q 160 180 270 160" stroke="#78716c" strokeWidth="1" strokeDasharray="2 3" opacity="0.2" />

              {/* Point Cloud Building Simulation */}
              {renderMode === "rgb" && (
                <g opacity="0.7">
                  {/* Building outline made of dense points */}
                  <polygon points="120,100 200,90 220,130 140,140" fill="none" stroke="#faedcd" strokeWidth="3" strokeDasharray="1 2" />
                  <polygon points="120,100 120,140 140,180 140,140" fill="none" stroke="#e7e3d4" strokeWidth="2.5" strokeDasharray="1 2" />
                  {/* Rooftop points */}
                  <circle cx="160" cy="115" r="4" fill="#faedcd" />
                  <circle cx="180" cy="110" r="4" fill="#faedcd" />
                  <circle cx="150" cy="120" r="4" fill="#faedcd" />
                  <circle cx="170" cy="125" r="4" fill="#faedcd" />
                </g>
              )}

              {/* Classification Mode Simulation (colors by classes) */}
              {renderMode === "classification" && (
                <g opacity="0.8">
                  {/* Roof points (orange/red class for building) */}
                  <polygon points="120,100 200,90 220,130 140,140" fill="none" stroke="#f97316" strokeWidth="3" strokeDasharray="1 2" />
                  {/* Vegetation class (green trees nearby) */}
                  <circle cx="80" cy="140" r="8" fill="none" stroke="#22c55e" strokeWidth="2" strokeDasharray="1 1" />
                  <circle cx="240" cy="120" r="10" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeDasharray="1 1" />
                  {/* Ground points class (yellowish bare earth) */}
                  <path d="M 20 200 L 300 200" stroke="#a1a1aa" strokeWidth="2" strokeDasharray="1 3" />
                </g>
              )}

              {/* Elevation Mode (graded color spectrum) */}
              {renderMode === "elevation" && (
                <g opacity="0.85">
                  {/* Higher elevation points (blue/purple) */}
                  <polygon points="120,100 200,90 220,130 140,140" fill="none" stroke="#3b82f6" strokeWidth="3" strokeDasharray="1 2" />
                  {/* Lower ground points (red/orange) */}
                  <path d="M 20 200 L 300 200" stroke="#ef4444" strokeWidth="2" strokeDasharray="1 3" />
                  {/* Medium height points (green/yellow) */}
                  <circle cx="80" cy="140" r="8" fill="none" stroke="#eab308" strokeWidth="2" strokeDasharray="1 1" />
                </g>
              )}

              {/* Intensity Mode */}
              {renderMode === "intensity" && (
                <g opacity="0.6">
                  {/* Standard grey points by return intensity */}
                  <polygon points="120,100 200,90 220,130 140,140" fill="none" stroke="#ffffff" strokeWidth="3" strokeDasharray="1 2" />
                  <path d="M 20 200 L 300 200" stroke="#3f3f46" strokeWidth="2" strokeDasharray="1 3" />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* 3D HUD info */}
        <div className="absolute top-3 left-3 bg-stone-900/90 border border-stone-850 px-2 py-1 rounded text-[9px] font-bold text-stone-300 flex items-center gap-1.5 pointer-events-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>FPS: 60.0 | Points: {(pointBudget * 0.74).toFixed(2)}M</span>
        </div>

        {/* Bounding box widget overlay */}
        <div className="absolute bottom-3 right-3 bg-stone-900/90 border border-stone-850 p-1.5 rounded-lg flex gap-1 pointer-events-auto shadow-md">
          <button className="p-1 hover:bg-stone-800 rounded text-stone-400 hover:text-white transition-all" title="Reset View">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button className="p-1 hover:bg-stone-800 rounded text-stone-400 hover:text-white transition-all" title="Orbit Control">
            <Compass className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* View Presets & Quick Camera Toggles */}
      <div className="p-4 border-b border-[#e7e3d4] bg-[#fcfaf2]/35">
        <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">Camera Presets</div>
        <div className="grid grid-cols-4 gap-1">
          {["Top", "Front", "Side", "Reset"].map((view) => (
            <button 
              key={view} 
              className="py-1 px-2 border border-[#e7e3d4] hover:bg-[#faedcd]/40 hover:border-[#d4a373] text-[10px] font-bold text-stone-600 rounded-lg transition-all"
            >
              {view}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Colorization Modes */}
      <div className="p-4 border-b border-[#e7e3d4]">
        <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">Colorization Modes</div>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: "rgb", label: "RGB Color" },
            { id: "intensity", label: "Intensity" },
            { id: "classification", label: "Classification" },
            { id: "elevation", label: "Elevation Map" },
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setRenderMode(mode.id)}
              className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold text-left border transition-all ${
                renderMode === mode.id 
                  ? "bg-[#faedcd] border-[#d4a373]/50 text-[#8c6b4a]" 
                  : "border-[#e7e3d4] text-stone-600 hover:bg-[#f5f2eb]"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Point Rendering Controls */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Lidar Tuning</div>
        
        {/* Point Size slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-stone-600">
            <span className="flex items-center gap-1"><Sliders className="w-3.5 h-3.5 text-stone-400" /> Point Size</span>
            <span className="text-[#d4a373]">{pointSize} px</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="8" 
            value={pointSize} 
            onChange={(e) => setPointSize(Number(e.target.value))}
            className="w-full accent-[#d4a373]"
          />
        </div>

        {/* Point Budget slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-stone-600">
            <span className="flex items-center gap-1"><Settings2 className="w-3.5 h-3.5 text-stone-400" /> Point Budget</span>
            <span className="text-[#d4a373]">{pointBudget.toFixed(1)} M</span>
          </div>
          <input 
            type="range" 
            min="1.0" 
            max="15.0" 
            step="0.5"
            value={pointBudget} 
            onChange={(e) => setPointBudget(Number(e.target.value))}
            className="w-full accent-[#d4a373]"
          />
        </div>

        {/* Clip Box filter toggle */}
        <div className="flex items-center justify-between p-2 border border-[#e7e3d4] rounded-xl hover:bg-[#fcfaf2]/50 transition-all cursor-pointer" onClick={() => setClipMode(!clipMode)}>
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-[#d4a373]" />
            <span className="text-xs font-semibold text-stone-700">3D Clip Box Filter</span>
          </div>
          <div className={`w-8 h-4 rounded-full p-0.5 transition-all ${clipMode ? "bg-[#d4a373]" : "bg-stone-200"}`}>
            <div className={`w-3.5 h-3.5 rounded-full bg-white transition-all ${clipMode ? "translate-x-4" : ""}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
