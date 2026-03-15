"use client";
import { useState, useMemo, useEffect } from "react";

import type { StandardRecord } from "@/lib/api";

const REQUIRED_FIELDS = ["name", "email", "company", "role"] as const;

type Props = {
  records: StandardRecord[];
};

export default function ImportedRecordsTable({ records }: Props) {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const pagedRecords = useMemo(
    () => records.slice((page - 1) * pageSize, page * pageSize),
    [records, page, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [records]);

  const handlePrev = () => setPage((p) => Math.max(1, p - 1));
  const handleNext = () => setPage((p) => Math.min(totalPages, p + 1));
  const handlePage = (p: number) => setPage(p);

  return (
    <div>
      <div className="overflow-x-auto rounded border border-zinc-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50">
            <tr>
              <th className="px-3 py-2 font-medium text-zinc-700">S.No.</th>
              {REQUIRED_FIELDS.map((field) => (
                <th key={field} className="px-3 py-2 font-medium text-zinc-700">
                  {field}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
              {pagedRecords.map((row, idx) => (
                <tr
                  key={idx}
                  className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50"}
                >
                  <td className="px-3 py-2 text-zinc-500">{(page - 1) * pageSize + idx + 1}</td>
                  <td className="px-3 py-2">{row.name}</td>
                  <td className="px-3 py-2">{row.email}</td>
                  <td className="px-3 py-2">{row.company}</td>
                  <td className="px-3 py-2">{row.role}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {/* Pagination controls */}
      <div className="flex items-center gap-2 self-end mt-2 justify-end">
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
