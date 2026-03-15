export type CsvPreviewRow = Record<string, string>;

export type UploadPreviewResponse = {
  headers: string[];
  preview: CsvPreviewRow[];
  csvId: string;
};

export type StandardRecord = {
  name: string;
  email: string;
  company: string;
  role: string;
};

export type ImportResponse = {
  imported: number;
  errors: Array<{ rowIndex: number; message: string }>;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8080";

export async function uploadCsv(file: File): Promise<UploadPreviewResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/csv/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.statusText}`);
  }

  return res.json();
}

export async function importCsv(
  mapping: Record<"name" | "email" | "company" | "role", string>,
  csvId: string,
): Promise<ImportResponse> {
  const res = await fetch(`${API_BASE}/csv/import`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mapping, csvId }),
  });

  if (!res.ok) {
    throw new Error(`Import failed: ${res.statusText}`);
  }

  return res.json();
}

export async function fetchRecords(): Promise<StandardRecord[]> {
  const res = await fetch(`${API_BASE}/csv/records`);
  if (!res.ok) {
    throw new Error(`Failed to fetch records: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchCsvRows(csvId: string): Promise<CsvPreviewRow[]> {
  const res = await fetch(`${API_BASE}/csv/rows/${csvId}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch CSV rows: ${res.statusText}`);
  }
  return res.json();
}
