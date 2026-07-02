"use client";

import React, { useState } from "react";
import Sidebar from "@/components/Sidebar";
import MapViewer from "@/components/MapViewer";
import PointCloudViewer from "@/components/PointCloudViewer";
import BottomPanel from "@/components/BottomPanel";
import { 
  BarChart3, 
  UploadCloud, 
  Map as MapIcon, 
  Settings, 
  FileText, 
  Boxes 
} from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#fcfaf2]">
      {/* Top section: Sidebar + Map + Point Cloud */}
      <div className="flex-1 flex min-h-0 relative">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        {/* Render Tab Views in Center */}
        {activeTab === "dashboard" && (
          <div className="flex-1 flex min-w-0 h-full relative">
            <MapViewer />
            <PointCloudViewer />
          </div>
        )}

        {activeTab === "upload" && (
          <div className="flex-1 p-8 overflow-y-auto flex flex-col justify-center items-center bg-[#fcfaf2]">
            <div className="max-w-xl w-full p-8 bg-white border border-[#e7e3d4] rounded-2xl shadow-sm text-center">
              <div className="w-16 h-16 bg-[#faedcd] text-[#8c6b4a] rounded-full flex items-center justify-center mx-auto mb-4">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-stone-800 mb-2">Upload Geospatial Dataset</h3>
              <p className="text-xs text-stone-500 mb-6">
                Drag and drop or browse to upload Orthomosaics (.tif), Digital Terrain Models (DTM),
                Digital Surface Models (DSM), or LiDAR Point Clouds (.las, .laz). Supports files up to 5 GB.
              </p>
              <div className="border-2 border-dashed border-[#e7e3d4] rounded-xl p-8 bg-[#fcfaf2]/50 hover:bg-[#faedcd]/10 transition-all cursor-pointer">
                <span className="text-xs font-semibold text-stone-600 block mb-1">Select a File to Upload</span>
                <span className="text-[10px] text-stone-400">LAS, LAZ, TIF, GeoTIFF, SHP, GeoJSON (Max 5GB)</span>
              </div>
              <div className="mt-4 text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                Resumable Chunk-Streaming Enabled
              </div>
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="flex-1 p-8 overflow-y-auto bg-[#fcfaf2] space-y-6">
            <h2 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#d4a373]" /> Area Analytics
            </h2>
            <div className="grid grid-cols-4 gap-4">
              {[
                { title: "Building Count", val: "1,482", desc: "AI Detected Shapes" },
                { title: "Avg Building Height", val: "12.4 m", desc: "Calculated from DTM-DSM" },
                { title: "Road Network Length", val: "18.6 km", desc: "Classified Vector Lines" },
                { title: "Tree Canopy Coverage", val: "14.2 %", desc: "4,204.6 sq m area" },
              ].map((stat, idx) => (
                <div key={idx} className="p-4 bg-white border border-[#e7e3d4] rounded-xl shadow-sm">
                  <div className="text-[10px] font-bold text-stone-400 uppercase">{stat.title}</div>
                  <div className="text-2xl font-bold text-stone-800 mt-1">{stat.val}</div>
                  <div className="text-[10px] text-stone-500 font-medium mt-1">{stat.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "reports" && (
          <div className="flex-1 p-8 overflow-y-auto bg-[#fcfaf2] space-y-6">
            <h2 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#d4a373]" /> PDF Report Generator
            </h2>
            <div className="bg-white p-6 border border-[#e7e3d4] rounded-xl max-w-xl space-y-4">
              <p className="text-xs text-stone-600">
                Generate a professional multi-page GIS analysis PDF report containing project title,
                study area description, coordinate reference layouts, and feature tables for buildings, roads, and trees.
              </p>
              <button className="py-2.5 px-4 bg-[#d4a373] hover:bg-[#c39262] text-white text-xs font-bold rounded-lg transition-all shadow-sm">
                Generate GIS Report
              </button>
            </div>
          </div>
        )}

        {activeTab === "layout" && (
          <div className="flex-1 p-8 overflow-y-auto bg-[#fcfaf2] space-y-6">
            <h2 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              <MapIcon className="w-5 h-5 text-[#d4a373]" /> Map Layout Export
            </h2>
            <div className="bg-white p-6 border border-[#e7e3d4] rounded-xl max-w-xl space-y-4">
              <p className="text-xs text-stone-600">
                Export current active map canvas with standardized elements including legends, coordinates,
                scale meters, and north arrow compasses. Output formats: SVG, PDF, PNG, DXF, DWG.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {["PDF Document", "PNG Image", "DWG AutoCAD"].map((fmt) => (
                  <button key={fmt} className="py-2 px-3 border border-[#e7e3d4] hover:bg-[#faedcd]/40 text-xs font-semibold text-stone-700 rounded-lg text-center transition-all">
                    Export {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="flex-1 p-8 overflow-y-auto bg-[#fcfaf2] space-y-6">
            <h2 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#d4a373]" /> Platform Settings
            </h2>
            <div className="bg-white p-6 border border-[#e7e3d4] rounded-xl max-w-xl space-y-4">
              <div className="space-y-3">
                <label className="block text-xs font-bold text-stone-700">Coordinate Reference System (CRS)</label>
                <select className="w-full bg-[#fcfaf2] border border-[#e7e3d4] rounded-lg px-3 py-2 text-xs text-stone-700 focus:outline-none">
                  <option>WGS 84 / UTM zone 43N (EPSG:32643)</option>
                  <option>WGS 84 / Web Mercator (EPSG:3857)</option>
                  <option>WGS 84 (EPSG:4326)</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom status + log console */}
      <BottomPanel />
    </div>
  );
}
