const BASE_URL = "http://127.0.0.1:8000/api";

export interface Stats {
  total_files: number;
  total_size_bytes: number;
  pending_duplicate_files: number;
  space_reclaimable_bytes: number;
  flagged_files: number;
}

export interface DuplicateEntry {
  duplicate_id: number;
  duplicate_path: string;
  confidence_score: number;
  resolved: number;
  original_id: number;
  original_path: string;
  size: number;
}

export interface FilterRule {
  rule_id: number;
  rule_type: "whitelist" | "blacklist";
  pattern: string;
  action: string | null;
  active: number;
}

export interface Category {
  category_id: number;
  category_name: string;
  keywords: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getStats: () => request<Stats>("/stats"),
  scan: (directory: string) =>
    request<{ files_scanned: number; duplicate_groups: number; duplicate_files: number; space_reclaimable_bytes: number }>(
      "/scan",
      { method: "POST", body: JSON.stringify({ directory }) }
    ),
  classify: () => request<{ classified: number; flagged: number; total_files: number }>("/classify", { method: "POST" }),
  getDuplicates: () => request<{ duplicates: DuplicateEntry[] }>("/duplicates"),
  resolveDuplicates: (duplicate_ids: number[]) =>
    request<{ deleted: number[]; errors: any[] }>("/duplicates/resolve", {
      method: "POST",
      body: JSON.stringify({ duplicate_ids }),
    }),
  getCategories: () => request<{ categories: Category[] }>("/categories"),
  createCategory: (category_name: string, keywords: string) =>
    request("/categories", { method: "POST", body: JSON.stringify({ category_name, keywords }) }),
  getFilterRules: () => request<{ rules: FilterRule[] }>("/filter-rules"),
  createFilterRule: (rule_type: string, pattern: string, action?: string) =>
    request("/filter-rules", { method: "POST", body: JSON.stringify({ rule_type, pattern, action }) }),
  deleteFilterRule: (rule_id: number) => request(`/filter-rules/${rule_id}`, { method: "DELETE" }),
};

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
