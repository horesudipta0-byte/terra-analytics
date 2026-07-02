"use client";

import React, { useState } from "react";
import { 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Compass, 
  MousePointerClick, 
  Ruler, 
  Navigation, 
  Search, 
  Edit2
} from "lucide-react";

interface MapViewerProps {
  features?: any;
}

export default function MapViewer({ features }: MapViewerProps) {
  const [layers, setLayers] = useState({
    buildings: true,
    trees: true,
    roads: true,
    dsm: false,
    dtm: false,
    ortho: true,
    ndvi: false,
    fcc: false,
    hillshade: false,
    footprint: true,
  });

  const [activeTool, setActiveTool] = useState("select");
  const [coords, setCoords] = useState({ x: 77.5946, y: 12.9716 });
  const [zoom, setZoom] = useState(16);

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Convert GPS coordinates to local SVG layout coordinate space
  const projectCoords = (lngLat: number[]) => {
    const [lng, lat] = lngLat;
    const minLng = 77.5900;
    const maxLng = 77.6000;
    const minLat = 12.9700;
    const maxLat = 12.9800;
    
    const x = ((lng - minLng) / (maxLng - minLng)) * 800;
    const y = (1.0 - (lat - minLat) / (maxLat - minLat)) * 600;
    return [x, y];
  };

  // Filter features if database features are passed from API
  const buildingFeatures = features?.features?.filter((f: any) => f.properties?.feature_type === "building") || [];
  const treeFeatures = features?.features?.filter((f: any) => f.properties?.feature_type === "tree") || [];
  const roadFeatures = features?.features?.filter((f: any) => f.properties?.feature_type === "road") || [];
  const hasDBFeatures = (features?.features?.length ?? 0) > 0;

  return (
    <div className="flex-1 bg-[#f5f2eb] relative flex flex-col min-w-0 border-r border-[#e7e3d4] h-full overflow-hidden">
      {/* Map Header Toolbar */}
      <div className="h-14 bg-white/95 backdrop-blur-sm border-b border-[#e7e3d4] flex items-center justify-between px-6 z-10 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search coordinates or features..." 
              className="w-full bg-[#fcfaf2] border border-[#e7e3d4] rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#d4a373] text-stone-800 placeholder-stone-400"
            />
          </div>
        </div>

        {/* Drawing & Interaction Tools */}
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => setActiveTool("select")}
            className={`p-2 rounded-lg transition-all ${
              activeTool === "select" ? "bg-[#faedcd] text-[#8c6b4a]" : "hover:bg-[#f5f2eb] text-stone-600"
            }`}
            title="Feature Selection"
          >
            <MousePointerClick className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setActiveTool("measure")}
            className={`p-2 rounded-lg transition-all ${
              activeTool === "measure" ? "bg-[#faedcd] text-[#8c6b4a]" : "hover:bg-[#f5f2eb] text-stone-600"
            }`}
            title="Measure Area/Distance"
          >
            <Ruler className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setActiveTool("draw")}
            className={`p-2 rounded-lg transition-all ${
              activeTool === "draw" ? "bg-[#faedcd] text-[#8c6b4a]" : "hover:bg-[#f5f2eb] text-stone-600"
            }`}
            title="Drawing Tools"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Map Render Zone */}
      <div className="flex-1 relative overflow-hidden" onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const pctX = (e.clientX - rect.left) / rect.width;
        const pctY = (e.clientY - rect.top) / rect.height;
        setCoords({
          x: 77.5946 + (pctX - 0.5) * 0.01,
          y: 12.9716 - (pctY - 0.5) * 0.01
        });
      }}>
        {/* Mock Map Background Layer */}
        <div className="absolute inset-0 bg-[#f5f2eb] flex items-center justify-center pointer-events-none select-none">
          <div className="w-full h-full relative opacity-85">
            {/* Soft grid lines to resemble a map grid */}
            <div className="absolute inset-0 bg-[radial-gradient(#e7e3d4_1.5px,transparent_1.5px)] [background-size:24px_24px]" />
            
            <svg className="w-full h-full absolute inset-0">
              {/* Orthophoto Base Simulation */}
              {layers.ortho && (
                <rect width="100%" height="100%" fill="#faedcd" fillOpacity="0.15" />
              )}
              {/* Hillshade/Elevation Difference Simulation */}
              {layers.hillshade && (
                <defs>
                  <linearGradient id="hill" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#78716c" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
              )}
              {layers.hillshade && (
                <rect width="100%" height="100%" fill="url(#hill)" />
              )}

              {/* RENDER ACTUAL DATABASE FEATURES OR FALLBACK MOCKS */}
              {hasDBFeatures ? (
                <>
                  {/* Roads vector layer */}
                  {layers.roads && (
                    <g stroke="#faedcd" strokeWidth="4" strokeLinecap="round" opacity="0.9">
                      {roadFeatures.map((f: any, idx: number) => {
                        const pathStr = f.geometry.coordinates
                          .map(projectCoords)
                          .map((p: any, i: number) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`)
                          .join(" ");
                        return <path key={idx} d={pathStr} stroke="#d4a373" strokeWidth="3.5" fill="none" />;
                      })}
                    </g>
                  )}

                  {/* Trees layer */}
                  {layers.trees && (
                    <g fill="#10b981" fillOpacity="0.35" stroke="#047857" strokeWidth="1">
                      {treeFeatures.map((f: any, idx: number) => {
                        const [x, y] = projectCoords(f.geometry.coordinates);
                        const r = f.properties?.canopy_diameter ? f.properties.canopy_diameter * 2.5 : 8;
                        return (
                          <g key={idx}>
                            <circle cx={x} cy={y} r={r} />
                            <circle cx={x} cy={y} r={1.5} fill="#047857" />
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* Buildings vector layer (red fill, yellow outline) */}
                  {layers.buildings && (
                    <g fill="#ef4444" fillOpacity="0.35" stroke="#f59e0b" strokeWidth="1.5" strokeLinejoin="round">
                      {buildingFeatures.map((f: any, idx: number) => {
                        const points = f.geometry.coordinates[0].map(projectCoords);
                        const pointsStr = points.map((p: any) => `${p[0]},${p[1]}`).join(" ");
                        return <polygon key={idx} points={pointsStr} />;
                      })}
                    </g>
                  )}
                </>
              ) : (
                // Mock fallback features
                <>
                  {/* Roads vector layer */}
                  {layers.roads && (
                    <g stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.8">
                      <path d="M 100 100 L 500 300 L 800 200" stroke="#f5d0a9" strokeWidth="8" />
                      <path d="M 300 200 L 320 600" stroke="#f5d0a9" strokeWidth="8" />
                      <path d="M 100 100 L 500 300 L 800 200" />
                      <path d="M 300 200 L 320 600" />
                    </g>
                  )}

                  {/* Trees layer */}
                  {layers.trees && (
                    <g fill="#10b981" fillOpacity="0.3" stroke="#047857" strokeWidth="1.5">
                      {[
                        [200, 150, 15], [230, 180, 18], [210, 200, 12],
                        [450, 350, 22], [480, 320, 16], [650, 150, 25]
                      ].map((t, idx) => (
                        <g key={idx}>
                          <circle cx={t[0]} cy={t[1]} r={t[2]} />
                          <circle cx={t[0]} cy={t[1]} r={3} fill="#047857" />
                        </g>
                      ))}
                    </g>
                  )}

                  {/* Buildings vector layer */}
                  {layers.buildings && (
                    <g fill="#ef4444" fillOpacity="0.35" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round">
                      <polygon points="350,120 420,130 410,180 340,170" />
                      <polygon points="520,220 580,240 560,290 500,270" />
                      <polygon points="150,350 250,330 230,420 130,440" />
                      <polygon points="580,80 660,110 640,160 560,130" />
                    </g>
                  )}
                </>
              )}

              {/* Point Cloud Footprint Simulation */}
              {layers.footprint && (
                <rect x="50" y="50" width="700" height="550" fill="none" stroke="#d4a373" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
              )}
            </svg>
          </div>
        </div>

        {/* Map Overlays: Map Metadata */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-sm px-3.5 py-2.5 border border-[#e7e3d4] rounded-xl shadow-md flex items-center gap-2.5 pointer-events-auto">
            <Navigation className="w-5 h-5 text-[#d4a373]" />
            <div>
              <div className="text-xs font-bold text-stone-800">2D Map Canvas</div>
              <div className="text-[10px] text-stone-500 font-medium">Coordinate System: EPSG:4326 (WGS84)</div>
            </div>
          </div>
        </div>

        {/* Compass & Scale Overlays */}
        <div className="absolute bottom-4 left-4 z-10 pointer-events-none bg-white/90 backdrop-blur-sm px-2.5 py-1.5 border border-[#e7e3d4] rounded-lg shadow-sm text-[10px] font-semibold text-stone-600 flex items-center gap-3">
          <Compass className="w-4 h-4 text-stone-400" />
          <span>Scale 1 : 2,500</span>
          <div className="w-16 h-1 border-b-2 border-r-2 border-l-2 border-stone-800" />
          <span>50 m</span>
        </div>

        {/* North Arrow and Navigation widgets (Right floating) */}
        <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-1.5">
          <button 
            onClick={() => setZoom(z => z + 1)}
            className="w-9 h-9 bg-white hover:bg-[#fcfaf2] border border-[#e7e3d4] rounded-xl flex items-center justify-center text-stone-600 shadow-md transition-all active:scale-95"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setZoom(z => Math.max(1, z - 1))}
            className="w-9 h-9 bg-white hover:bg-[#fcfaf2] border border-[#e7e3d4] rounded-xl flex items-center justify-center text-stone-600 shadow-md transition-all active:scale-95"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button 
            className="w-9 h-9 bg-white hover:bg-[#fcfaf2] border border-[#e7e3d4] rounded-xl flex items-center justify-center text-stone-600 shadow-md transition-all active:scale-95"
            title="Reset Rotation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Layer Manager Panel (Floating Left) */}
        <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-sm border border-[#e7e3d4] w-48 rounded-lg shadow-md flex flex-col max-h-[85%] overflow-hidden">
          <div className="px-3 py-1.5 border-b border-[#e7e3d4] flex items-center justify-between bg-[#fcfaf2]">
            <span className="text-[10px] font-bold text-stone-850 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#d4a373]" />
              Layers
            </span>
          </div>
          <div className="flex-1 p-2 overflow-y-auto space-y-1">
            <div className="text-[8px] font-bold text-stone-400 uppercase tracking-wider mb-0.5 px-1">GIS Features</div>
            {[
              { id: "buildings", label: "Buildings", color: "bg-red-400" },
              { id: "trees", label: "Trees", color: "bg-emerald-500" },
              { id: "roads", label: "Roads", color: "bg-amber-400" },
            ].map(l => (
              <label key={l.id} className="flex items-center justify-between p-1 hover:bg-[#fcfaf2] rounded cursor-pointer text-[10px] font-semibold text-stone-700">
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-sm ${l.color}`} />
                  {l.label}
                </span>
                <input 
                  type="checkbox" 
                  checked={layers[l.id as keyof typeof layers]} 
                  onChange={() => toggleLayer(l.id as keyof typeof layers)}
                  className="rounded text-[#d4a373] focus:ring-[#ring] w-3 h-3 border-stone-300"
                />
              </label>
            ))}

            <div className="h-px bg-[#e7e3d4] my-1.5" />
            <div className="text-[8px] font-bold text-stone-400 uppercase tracking-wider mb-0.5 px-1">Rasters & Terrain</div>
            {[
              { id: "ortho", label: "Orthophoto" },
              { id: "dsm", label: "DSM Model" },
              { id: "dtm", label: "DTM Model" },
              { id: "ndvi", label: "NDVI Index" },
              { id: "fcc", label: "FCC Imagery" },
              { id: "hillshade", label: "Hillshade" },
            ].map(l => (
              <label key={l.id} className="flex items-center justify-between p-1 hover:bg-[#fcfaf2] rounded cursor-pointer text-[10px] font-medium text-stone-600">
                <span>{l.label}</span>
                <input 
                  type="checkbox" 
                  checked={layers[l.id as keyof typeof layers]} 
                  onChange={() => toggleLayer(l.id as keyof typeof layers)}
                  className="rounded text-[#d4a373] focus:ring-[#ring] w-3 h-3 border-stone-300"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Map Coordinates footer */}
      <div className="h-8 bg-white border-t border-[#e7e3d4] flex items-center justify-between px-6 text-[10px] font-semibold text-stone-500 shrink-0">
        <div className="flex gap-4">
          <span>Lat: {coords.y.toFixed(6)}° N</span>
          <span>Lng: {coords.x.toFixed(6)}° E</span>
        </div>
        <span>Zoom: {zoom}</span>
      </div>
    </div>
  );
}
