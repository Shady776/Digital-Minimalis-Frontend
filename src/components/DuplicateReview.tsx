import { useEffect, useState } from "react";
import { api, formatBytes } from "../api";
import type { DuplicateEntry } from "../api";

export default function DuplicateReview() {
  const [duplicates, setDuplicates] = useState<DuplicateEntry[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { duplicates } = await api.getDuplicates();
      setDuplicates(duplicates);
      setSelected(new Set());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(duplicates.map((d) => d.duplicate_id)));
  const clearAll = () => setSelected(new Set());

  const totalSelectedBytes = duplicates
    .filter((d) => selected.has(d.duplicate_id))
    .reduce((sum, d) => sum + d.size, 0);

  const handleConfirm = async () => {
    if (selected.size === 0) return;
    setConfirming(true);
    setMessage(null);
    try {
      const result = await api.resolveDuplicates(Array.from(selected));
      setMessage(`Removed ${result.deleted.length} duplicate file(s), reclaiming ${formatBytes(totalSelectedBytes)}.`);
      await load();
    } catch (e: any) {
      setMessage(e.message || "Something went wrong.");
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return <p className="font-body text-mist">Loading duplicates…</p>;
  }

  if (duplicates.length === 0) {
    return (
      <div className="bg-white border border-line rounded-2xl p-10 text-center">
        <p className="font-display text-lg text-ink mb-1">No duplicates pending review</p>
        <p className="font-body text-sm text-mist">Run a scan from the Dashboard tab to find duplicate files.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Duplicate files</h2>
          <p className="font-body text-sm text-mist mt-1">
            Each row is a copy of an existing file. Select the copies you want removed — originals are always kept.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={selectAll} className="text-sm font-body text-moss-dark hover:underline">
            Select all
          </button>
          <span className="text-line">|</span>
          <button onClick={clearAll} className="text-sm font-body text-mist hover:underline">
            Clear
          </button>
        </div>
      </div>

      <div className="bg-white border border-line rounded-2xl overflow-hidden">
        {duplicates.map((d) => (
          <label
            key={d.duplicate_id}
            className="flex items-center gap-4 px-6 py-4 border-b border-line last:border-b-0 hover:bg-panel/60 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selected.has(d.duplicate_id)}
              onChange={() => toggle(d.duplicate_id)}
              className="w-4 h-4 accent-moss"
            />
            <div className="flex-1 min-w-0">
              <p className="font-mono text-sm text-ink truncate">{d.duplicate_path}</p>
              <p className="font-mono text-xs text-mist truncate mt-0.5">copy of {d.original_path}</p>
            </div>
            <span className="font-body text-sm text-mist whitespace-nowrap">{formatBytes(d.size)}</span>
          </label>
        ))}
      </div>

      <div className="flex items-center justify-between bg-moss-light rounded-2xl px-6 py-4">
        <p className="font-body text-sm text-moss-dark">
          {selected.size} file(s) selected — {formatBytes(totalSelectedBytes)} to reclaim
        </p>
        <button
          onClick={handleConfirm}
          disabled={selected.size === 0 || confirming}
          className="bg-moss hover:bg-moss-dark disabled:opacity-40 text-white font-body font-medium text-sm rounded-lg px-6 py-2.5 transition-colors"
        >
          {confirming ? "Removing…" : "Confirm & delete selected"}
        </button>
      </div>
      {message && <p className="font-body text-sm text-ink">{message}</p>}
    </div>
  );
}
