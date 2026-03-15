"use client";

import { useEffect, useMemo, useState } from "react";
import { levenshtein } from "@/lib/levenshtein";
import {
  StandardRecord,
  fetchRecords,
  importCsv,
  uploadCsv,
  UploadPreviewResponse,
} from "@/lib/api";

import dynamic from "next/dynamic";
import { fetchCsvRows } from "@/lib/api";

const REQUIRED_FIELDS = ["name", "email", "company", "role"] as const;
export type RequiredField = (typeof REQUIRED_FIELDS)[number];


const ReviewTable = dynamic(() => import("./review-table"), { ssr: false });
const ImportedRecordsTable = dynamic(() => import("./imported-records-table"), { ssr: false });

export default function Home() {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [preview, setPreview] = useState<UploadPreviewResponse | null>(null);
  const [mapping, setMapping] = useState<Record<RequiredField, string>>({
    name: "",
    email: "",
    company: "",
    role: "",
  });
  const [records, setRecords] = useState<StandardRecord[]>([]);
  const [importResult, setImportResult] = useState<
    { imported: number; errors: Array<{ rowIndex: number; message: string }> } | null
  >(null);
  const [importing, setImporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [csvId, setCsvId] = useState<string | null>(null);
  const [reviewRows, setReviewRows] = useState<Array<Record<string, string>>>([]);
  const [reviewLoading, setReviewLoading] = useState(false);

  const headers = useMemo(() => preview?.headers ?? [], [preview]);

  useEffect(() => {
    fetchRecords().then(setRecords).catch(() => setRecords([]));
  }, []);

  const onFileChange = async (file: File | null) => {
    setUploadError(null);
    setStatusMessage(null);
    setPreview(null);
    setImportResult(null);

    if (!file) return;

    setUploading(true);
    try {
      const response = await uploadCsv(file);
      setPreview(response);
      setCsvId(response.csvId);

      // Pre-fill mapping with Levenshtein-based best-guess matches
      const normalized = response.headers.map((h) => h.toLowerCase().trim());
      const guess: Record<string, string> = {
        name: "",
        email: "",
        company: "",
        role: "",
      };

      // Aliases for semantic matching
      const aliases: Record<string, string[]> = {
        name: ["full name", "name"],
        email: ["email", "work email"],
        company: ["company", "organisation", "organization"],
        role: ["role", "designation"],
      };

      for (const field of REQUIRED_FIELDS) {
        // Try alias match first
        let found = "";
        for (const alias of aliases[field]) {
          const idx = normalized.indexOf(alias);
          if (idx !== -1) {
            found = response.headers[idx];
            break;
          }
        }
        // If not found, use Levenshtein distance
        if (!found) {
          let minDist = Infinity;
          let bestHeader = "";
          for (const header of response.headers) {
            const dist = levenshtein(field.toLowerCase(), header.toLowerCase().trim());
            if (dist < minDist) {
              minDist = dist;
              bestHeader = header;
            }
          }
          // Only auto-map if reasonably close (distance <= 3)
          if (minDist <= 3) found = bestHeader;
        }
        guess[field] = found;
      }

      setMapping(guess);
    } catch (error) {
      setUploadError((error as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleReview = async () => {
    if (!csvId) return;
    setShowReview(true);
    setReviewLoading(true);
    setReviewRows([]);
    try {
      const rows = await fetchCsvRows(csvId);
      setReviewRows(rows);
    } catch (err) {
      setStatusMessage("Failed to load full table for review.");
    } finally {
      setReviewLoading(false);
    }
  };
  const handleBackToMapping = () => {
    setShowReview(false);
  };
  const handleImportFromReview = async () => {
    if (!csvId) return;
    setImporting(true);
    setImportResult(null);
    setStatusMessage(null);
    try {
      const result = await importCsv(mapping, csvId);
      setImportResult(result);
      setStatusMessage(`Imported ${result.imported} record(s).`);
      const latest = await fetchRecords();
      setRecords(latest);
      setShowReview(false);
    } catch (err) {
      setStatusMessage((err as Error).message);
    } finally {
      setImporting(false);
    }
  };

  const hasMappingErrors = REQUIRED_FIELDS.some((field) => !mapping[field]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white py-6 px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-sky-700">CSV Import & Field Mapping</h1>
            <p className="text-sm text-zinc-600">
              Upload a CSV, map columns to required fields, and import standardized records.
            </p>
          </div>
          <div className="text-sm text-zinc-500">
            Backend: localhost:3001 • Frontend: localhost:3000
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">1. Upload CSV</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Choose a CSV file and preview the first 5 rows.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="cursor-pointer rounded border border-dashed border-zinc-300 bg-zinc-50 px-4 py-2 text-sm hover:bg-zinc-100">
              <span className="font-medium">Select file</span>
              <input
                type="file"
                accept=".csv"
                className="sr-only"
                onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
              />
            </label>
            {uploading && <span className="text-sm text-zinc-600">Parsing CSV…</span>}
            {uploadError && <span className="text-sm text-red-600">{uploadError}</span>}
          </div>

          {preview && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold">Preview (first 5 rows)</h3>
              <div className="mt-2 overflow-x-auto rounded border border-zinc-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50">
                    <tr>
                      {preview.headers.map((header) => (
                        <th key={header} className="px-3 py-2 font-medium text-zinc-700">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.preview.map((row, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50"}>
                        {preview.headers.map((header) => (
                          <td key={header} className="px-3 py-2">
                            {row[header] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {preview && !showReview && (
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">2. Map Fields</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Map the CSV columns to the required system fields.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {REQUIRED_FIELDS.map((field) => (
                <label key={field} className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-zinc-700">{field}</span>
                  <select
                    className="rounded border border-zinc-200 bg-white px-3 py-2 text-sm"
                    value={mapping[field]}
                    onChange={(event) =>
                      setMapping((prev) => ({ ...prev, [field]: event.target.value }))
                    }
                  >
                    <option value="">Select CSV column</option>
                    {headers.map((header) => (
                      <option key={header} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                className="inline-flex items-center justify-center rounded bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
                disabled={hasMappingErrors || importing}
                onClick={handleReview}
              >
                Review Full Table
              </button>

              {hasMappingErrors && (
                <span className="text-sm text-amber-700">
                  Please map all required fields before importing.
                </span>
              )}
            </div>

            {importResult && (
              <div className="mt-4 rounded border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                Imported {importResult.imported} record(s).
                {importResult.errors.length > 0 && (
                  <div className="mt-2">
                    <div className="font-medium">Errors:</div>
                    <ul className="list-disc pl-5">
                      {importResult.errors.map((err) => (
                        <li key={err.rowIndex}>
                          Row {err.rowIndex + 1}: {err.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {statusMessage && (
              <div className="mt-4 text-sm text-zinc-600">{statusMessage}</div>
            )}
          </section>
        )}
        {preview && showReview && (
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">3. Review Mapped Table</h2>
            <ReviewTable
              headers={headers}
              rows={reviewRows}
              mapping={mapping}
              requiredFields={REQUIRED_FIELDS as unknown as string[]}
              onBack={handleBackToMapping}
              onImport={handleImportFromReview}
              loading={reviewLoading}
            />
            {importResult && (
              <div className="mt-4 rounded border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                Imported {importResult.imported} record(s).
                {importResult.errors.length > 0 && (
                  <div className="mt-2">
                    <div className="font-medium">Errors:</div>
                    <ul className="list-disc pl-5">
                      {importResult.errors.map((err) => (
                        <li key={err.rowIndex}>
                          Row {err.rowIndex + 1}: {err.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            {statusMessage && (
              <div className="mt-4 text-sm text-zinc-600">{statusMessage}</div>
            )}
          </section>
        )}

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold">Imported Records</h2>
            <p className="text-sm text-zinc-600">
              The backend stores imported records in memory for the lifetime of the server.
            </p>
          </div>

          {records.length === 0 ? (
            <div className="mt-4 text-sm text-zinc-600">No records imported yet.</div>
          ) : (
            <ImportedRecordsTable records={records} />
          )}
        </section>
      </main>
    </div>
  );
}
