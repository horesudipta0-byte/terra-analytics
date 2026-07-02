"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import MapViewer from "@/components/MapViewer";
import PointCloudViewer from "@/components/PointCloudViewer";
import ChatBot from "@/components/ChatBot";
import { 
  BarChart3, 
  UploadCloud, 
  Map as MapIcon, 
  Settings, 
  FileText, 
  Loader2 
} from "lucide-react";
import { 
  getProjects, 
  createProject, 
  getFeaturesGeoJSON, 
  getStatistics, 
  triggerExtraction,
  uploadDatasetInChunks,
  Project,
  StatisticsSummary
} from "@/services/api";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [project, setProject] = useState<Project | null>(null);
  const [features, setFeatures] = useState<any>(null);
  const [stats, setStats] = useState<StatisticsSummary | null>(null);
  
  // Loading & uploading states
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isExtracting, setIsExtracting] = useState(false);
  const [logs, setLogs] = useState<string[]>(["INFO: Connecting to backend API..."]);

  // 1. Fetch or initialize project on mount
  useEffect(() => {
    async function initPlatform() {
      try {
        setLogs(prev => [...prev, "INFO: Fetching active projects..."]);
        const projectsList = await getProjects();
        
        let activeProj = null;
        if (projectsList.length === 0) {
          setLogs(prev => [...prev, "INFO: No active projects found. Initializing default project..."]);
          activeProj = await createProject("Bangalore Area Model", "AI Geospatial processing area sample");
          setLogs(prev => [...prev, `SUCCESS: Created default project: ${activeProj.name}`]);
        } else {
          activeProj = projectsList[0];
          setLogs(prev => [...prev, `SUCCESS: Loaded project: ${activeProj.name}`]);
        }
        
        setProject(activeProj);
        await refreshProjectData(activeProj.id);
      } catch (err) {
        setLogs(prev => [...prev, `ERROR: Failed to connect to database. Fallback mock active.`]);
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    initPlatform();
  }, []);

  // Refresh features and stats
  async function refreshProjectData(projectId: number) {
    try {
      const geojson = await getFeaturesGeoJSON(projectId);
      setFeatures(geojson);
      
      const statsData = await getStatistics(projectId);
      setStats(statsData.summary);
      setLogs(prev => [
        ...prev, 
        `INFO: Loaded ${geojson.features?.length || 0} features from database.`,
        "SUCCESS: Synchronized analytics dashboard."
      ]);
    } catch (err) {
      console.error("Failed to load project details", err);
    }
  }

  // Handle chunk file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !project) return;

    // Determine type by extension or default
    let type: "dsm" | "dtm" | "ortho" | "point_cloud" = "ortho";
    const nameLower = file.name.toLowerCase();
    if (nameLower.includes("dsm")) type = "dsm";
    else if (nameLower.includes("dtm")) type = "dtm";
    else if (nameLower.includes("las") || nameLower.includes("laz")) type = "point_cloud";

    setIsUploading(true);
    setUploadProgress(0);
    setLogs(prev => [...prev, `INFO: Starting resumable chunk upload for: ${file.name} (${type.toUpperCase()})`]);

    try {
      await uploadDatasetInChunks(project.id, file, type, (progress) => {
        setUploadProgress(progress);
      });
      setLogs(prev => [...prev, `SUCCESS: File ${file.name} uploaded chunk-by-chunk and validated.`]);
      
      // Auto trigger feature extraction after upload
      await handleExtraction();
    } catch (err: any) {
      setLogs(prev => [...prev, `ERROR: Upload failed: ${err.message}`]);
    } finally {
      setIsUploading(false);
    }
  };

  // Run feature extraction pipeline
  const handleExtraction = async () => {
    if (!project) return;
    setIsExtracting(true);
    setLogs(prev => [...prev, "INFO: Launching AI feature extraction pipeline on backend..."]);
    
    try {
      const res = await triggerExtraction(project.id);
      setLogs(prev => [
        ...prev, 
        `SUCCESS: AI Feature Extraction completed: Extracted ${res.features_extracted} features.`,
        `INFO: Buildings: ${res.details.buildings}, Trees: ${res.details.trees}, Roads: ${res.details.roads}`
      ]);
      await refreshProjectData(project.id);
      setActiveTab("dashboard");
    } catch (err: any) {
      setLogs(prev => [...prev, `ERROR: AI pipeline failed: ${err.message}`]);
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#fcfaf2]">
      {/* Top section: Sidebar + Map + Point Cloud */}
      <div className="flex-1 flex min-h-0 relative">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        {/* Render Tab Views in Center */}
        {activeTab === "dashboard" && (
          <div className="flex-1 flex min-w-0 h-full relative">
            <MapViewer features={features} />
            <PointCloudViewer />
          </div>
        )}

        {activeTab === "upload" && (
          <div className="flex-1 p-8 overflow-y-auto flex flex-col justify-center items-center bg-[#fcfaf2]">
            <div className="max-w-xl w-full p-8 bg-white border border-[#e7e3d4] rounded-2xl shadow-sm text-center space-y-6">
              <div className="w-16 h-16 bg-[#faedcd] text-[#8c6b4a] rounded-full flex items-center justify-center mx-auto">
                {isUploading || isExtracting ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : (
                  <UploadCloud className="w-8 h-8" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-bold text-stone-800">Geospatial Processing Engine</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Upload raw geospatial data (.tif, .las, .laz) to extract terrain grids and detect object features.
                </p>
              </div>

              {/* Upload Status Card */}
              {isUploading && (
                <div className="p-4 bg-[#fcfaf2] border border-[#e7e3d4] rounded-xl space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-stone-600">
                    <span>Uploading Chunks...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-[#e7e3d4] rounded-full h-2 overflow-hidden">
                    <div className="bg-[#d4a373] h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {isExtracting && (
                <div className="p-4 bg-[#faedcd]/40 border border-[#d4a373]/30 rounded-xl flex items-center justify-center gap-3 text-xs font-bold text-[#8c6b4a]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#d4a373]" />
                  Running AI Polygon Detection Pipeline...
                </div>
              )}

              {!isUploading && !isExtracting && (
                <label className="border-2 border-dashed border-[#e7e3d4] rounded-xl p-8 bg-[#fcfaf2]/50 hover:bg-[#faedcd]/10 transition-all cursor-pointer block">
                  <input 
                    type="file" 
                    onChange={handleFileUpload} 
                    className="hidden" 
                    accept=".tif,.tiff,.las,.laz,.geojson"
                  />
                  <span className="text-xs font-bold text-stone-600 block mb-1">Select a File to Upload</span>
                  <span className="text-[10px] text-stone-400">Orthomosaic/DEM (.tif) or Lidar Point Cloud (.las, .laz)</span>
                </label>
              )}

              {/* Extraction trigger for existing files */}
              {!isUploading && !isExtracting && (
                <button
                  onClick={handleExtraction}
                  className="w-full py-2.5 bg-[#d4a373] hover:bg-[#c39262] text-white text-xs font-bold rounded-lg transition-all shadow-sm active:scale-95"
                >
                  Run AI Feature Extraction
                </button>
              )}

              <div className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">
                Resumable Chunk-Streaming & WebGL visualization Ready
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
                { title: "Building Count", val: stats?.building_count ?? "0", desc: "AI Detected Shapes" },
                { title: "Avg Building Height", val: stats ? `${stats.avg_building_height_m} m` : "0 m", desc: "Calculated from DTM-DSM" },
                { title: "Road Network Length", val: stats ? `${(stats.total_road_length_m / 1000).toFixed(2)} km` : "0 km", desc: "Classified Vector Lines" },
                { title: "Tree Canopy Coverage", val: stats ? `${stats.total_canopy_area_sqm} sqm` : "0 sqm", desc: "Total green cover" },
              ].map((stat, idx) => (
                <div key={idx} className="p-4 bg-white border border-[#e7e3d4] rounded-xl shadow-sm">
                  <div className="text-[10px] font-bold text-stone-400 uppercase">{stat.title}</div>
                  <div className="text-2xl font-bold text-stone-800 mt-1">{stat.val}</div>
                  <div className="text-[10px] text-stone-500 font-medium mt-1">{stat.desc}</div>
                </div>
              ))}
            </div>

            {/* Sub-analytics breakdown */}
            {stats && (
              <div className="bg-white p-6 border border-[#e7e3d4] rounded-xl max-w-xl space-y-3">
                <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider">Road Classification Breakdown</h3>
                <div className="space-y-2">
                  {Object.entries(stats.road_types_meters).map(([type, len]) => (
                    <div key={type} className="flex justify-between text-xs font-semibold text-stone-600">
                      <span>{type} Road</span>
                      <span className="text-[#d4a373]">{len} meters</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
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

      {/* Floating AI ChatBot */}
      <ChatBot />
    </div>
  );
}
