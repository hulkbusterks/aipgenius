"use client";
import { useMemo, useState, useEffect } from "react";

export type ReviewTableProps = {
  headers: string[];
  rows: Array<Record<string, string>>;
  mapping: Record<string, string>;
  requiredFields: string[];
  onBack: () => void;
  onImport: (mapped: Array<Record<string, string>>) => void;
  loading?: boolean;
};

export default function ReviewTable({
  headers,
  rows,
  mapping,
  requiredFields,
  onBack,
  onImport,
  loading = false,
}: ReviewTableProps) {

  // Map all rows according to mapping
  const mappedRows = useMemo(() =>
    rows.map((row) => {
      const mapped: Record<string, string> = {};
      requiredFields.forEach((field) => {
        mapped[field] = row[mapping[field]] ?? "";
      });
      return mapped;
    }),
    [rows, mapping, requiredFields],
  );

  // Pagination state
  const [page, setPage] = useState(1);

  // Reset to page 1 when rows or mapping change
  useEffect(() => {
    setPage(1);
  }, [rows, mapping]);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(mappedRows.length / pageSize));
  const pagedRows = useMemo(
    () => mappedRows.slice((page - 1) * pageSize, page * pageSize),
    [mappedRows, page, pageSize]
  );

  const handlePrev = () => setPage((p) => Math.max(1, p - 1));
  const handleNext = () => setPage((p) => Math.min(totalPages, p + 1));
  const handlePage = (p: number) => setPage(p);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 min-h-[200px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sky-600" />
        <div className="text-sm text-zinc-600">Loading table…</div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 min-h-[200px]">
        <div className="text-sm text-zinc-600">No rows to review.</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-2">
        <button
          className="rounded bg-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-300"
          onClick={onBack}
        >
          Back to Mapping
        </button>
        <button
          className="rounded bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
          onClick={() => onImport(mappedRows)}
        >
          Import All Records
        </button>
      </div>
      <div className="overflow-x-auto rounded border border-zinc-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50">
            <tr>
              <th className="px-3 py-2 font-medium text-zinc-700">S.No.</th>
              {requiredFields.map((field) => (
                <th key={field} className="px-3 py-2 font-medium text-zinc-700">
                  {field}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedRows.map((row, idx) => (
              <tr
                key={idx}
                className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50"}
              >
                <td className="px-3 py-2 text-zinc-500">{(page - 1) * pageSize + idx + 1}</td>
                {requiredFields.map((field) => (
                  <td key={field} className="px-3 py-2">
                    {row[field]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Pagination controls */}
      <div className="flex items-center gap-2 self-end mt-2">
        <button
          className="rounded px-2 py-1 text-sm font-medium border border-zinc-300 bg-white hover:bg-zinc-100 disabled:opacity-50"
          onClick={handlePrev}
          disabled={page === 1}
        >
          Prev
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i + 1}
            className={`rounded px-2 py-1 text-sm font-medium border border-zinc-300 ${page === i + 1 ? "bg-sky-100 text-sky-700" : "bg-white hover:bg-zinc-100"}`}
            onClick={() => handlePage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
        <button
          className="rounded px-2 py-1 text-sm font-medium border border-zinc-300 bg-white hover:bg-zinc-100 disabled:opacity-50"
          onClick={handleNext}
          disabled={page === totalPages}
        >
          Next
        </button>
        <span className="ml-2 text-xs text-zinc-500">Page {page} of {totalPages}</span>
      </div>
    </div>
  );
}
