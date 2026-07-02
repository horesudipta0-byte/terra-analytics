const API_BASE_URL = "http://localhost:8000/api";

export interface Project {
  id: number;
  name: string;
  description?: string;
}

export interface StatisticsSummary {
  building_count: number;
  avg_building_height_m: number;
  max_building_height_m: number;
  total_building_area_sqm: number;
  road_count: number;
  total_road_length_m: number;
  road_types_meters: Record<string, number>;
  tree_count: number;
  avg_tree_height_m: number;
  total_canopy_area_sqm: number;
}

export async function getProjects(): Promise<Project[]> {
  const res = await fetch(`${API_BASE_URL}/projects`);
  if (!res.ok) throw new Error("Failed to fetch projects");
  return res.json();
}

export async function createProject(name: string, description: string = ""): Promise<Project> {
  const res = await fetch(`${API_BASE_URL}/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description }),
  });
  if (!res.ok) throw new Error("Failed to create project");
  return res.json();
}

export async function getFeaturesGeoJSON(projectId: number): Promise<any> {
  const res = await fetch(`${API_BASE_URL}/features/${projectId}/geojson`);
  if (!res.ok) throw new Error("Failed to fetch features GeoJSON");
  return res.json();
}

export async function getStatistics(projectId: number): Promise<{ summary: StatisticsSummary }> {
  const res = await fetch(`${API_BASE_URL}/statistics/${projectId}`);
  if (!res.ok) throw new Error("Failed to fetch statistics");
  return res.json();
}

export async function triggerExtraction(projectId: number): Promise<any> {
  const res = await fetch(`${API_BASE_URL}/process/extract/${projectId}`, {
    method: "POST",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || "Feature extraction failed");
  }
  return res.json();
}

// Resumable Chunk Uploader
export async function uploadDatasetInChunks(
  projectId: number,
  file: File,
  fileType: "dsm" | "dtm" | "ortho" | "point_cloud",
  onProgress: (progress: number) => void
): Promise<any> {
  const fileMB = file.size / (1024 * 1024);

  // 1. Init Upload
  const initRes = await fetch(`${API_BASE_URL}/upload/init`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      project_id: projectId,
      file_name: file.name,
      file_type: fileType,
      file_size: fileMB
    })
  });
  if (!initRes.ok) throw new Error("Upload initialization failed");
  const initData = await initRes.json();
  const datasetId = initData.dataset_id;

  // 2. Upload Chunks (2MB chunks)
  const chunkSize = 2 * 1024 * 1024;
  const totalChunks = Math.ceil(file.size / chunkSize);

  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const start = chunkIndex * chunkSize;
    const end = Math.min(start + chunkSize, file.size);
    const chunkBlob = file.slice(start, end);

    const formData = new FormData();
    formData.append("dataset_id", datasetId.toString());
    formData.append("chunk_index", chunkIndex.toString());
    formData.append("file", chunkBlob, file.name);

    const chunkRes = await fetch(`${API_BASE_URL}/upload/chunk`, {
      method: "POST",
      body: formData
    });
    if (!chunkRes.ok) throw new Error(`Chunk ${chunkIndex} upload failed`);

    // Callback progress
    const pct = Math.round(((chunkIndex + 1) / totalChunks) * 100);
    onProgress(pct);
  }

  // 3. Finalize Upload
  const finalizeRes = await fetch(`${API_BASE_URL}/upload/finalize?dataset_id=${datasetId}`, {
    method: "POST"
  });
  if (!finalizeRes.ok) throw new Error("Upload finalization failed");

  // 4. Validate Dataset asynchronously
  const validateRes = await fetch(`${API_BASE_URL}/process/validate/${datasetId}`, {
    method: "POST"
  });
  if (!validateRes.ok) throw new Error("Validation trigger failed");

  return validateRes.json();
}
