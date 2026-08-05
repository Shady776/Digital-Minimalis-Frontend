import { useEffect, useState } from "react";
import { api, formatBytes } from "../api";
import type { Stats } from "../api";

function ReclaimRing({ reclaimableBytes, totalBytes }: { reclaimableBytes: number; totalBytes: number }) {
  const radius = 88;
  const stroke = 14;
  const circumference = 2 * Math.PI * radius;
  const fraction = totalBytes > 0 ? Math.min(reclaimableBytes / totalBytes, 1) : 0;
  const offset = circumference * (1 - fraction);

  return (
    <div className="relative flex items-center justify-center">
      <svg width="220" height="220" viewBox="0 0 220 220" className="-rotate-90">
        <circle cx="110" cy="110" r={radius} fill="none" stroke="#E4E7E2" strokeWidth={stroke} />
        <circle
          cx="110"
          cy="110"
          r={radius}
          fill="none"
          stroke="#41564A"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-3xl font-semibold text-ink">{formatBytes(reclaimableBytes)}</span>
        <span className="font-body text-sm text-mist mt-1">reclaimable now</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [directory, setDirectory] = useState("");
  const [scanning, setScanning] = useState(false);
  const [lastScanMsg, setLastScanMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    try {
      const s = await api.getStats();
      setStats(s);
    } catch (e) {
      // stats not critical to surface loudly
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleScan = async () => {
    if (!directory.trim()) {
      setError("Enter a directory path to scan first.");
      return;
    }
    setError(null);
    setScanning(true);
    setLastScanMsg(null);
    try {
      const result = await api.scan(directory.trim());
      await api.classify();
      setLastScanMsg(
        `Scanned ${result.files_scanned} files — found ${result.duplicate_groups} duplicate groups (${result.duplicate_files} files, ${formatBytes(result.space_reclaimable_bytes)} reclaimable).`
      );
      await loadStats();
    } catch (e: any) {
      setError(e.message || "Scan failed.");
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-line rounded-2xl p-8">
        <h2 className="font-display text-xl font-semibold text-ink mb-1">Scan a folder</h2>
        <p className="font-body text-sm text-mist mb-5">
          Point the scanner at a directory on this machine. It will index every file, hash-compare for duplicates, and
          classify content — nothing is deleted until you confirm it.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            value={directory}
            onChange={(e) => setDirectory(e.target.value)}
            placeholder="/Users/you/Downloads"
            className="flex-1 font-mono text-sm border border-line rounded-lg px-4 py-3 bg-panel focus:outline-none focus:ring-2 focus:ring-moss/40"
          />
          <button
            onClick={handleScan}
            disabled={scanning}
            className="bg-moss hover:bg-moss-dark disabled:opacity-50 text-white font-body font-medium text-sm rounded-lg px-6 py-3 transition-colors"
          >
            {scanning ? "Scanning…" : "Scan directory"}
          </button>
        </div>
        {error && <p className="text-clay text-sm mt-3 font-body">{error}</p>}
        {lastScanMsg && <p className="text-moss-dark text-sm mt-3 font-body">{lastScanMsg}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white border border-line rounded-2xl p-8 flex items-center justify-center">
          <ReclaimRing
            reclaimableBytes={stats?.space_reclaimable_bytes ?? 0}
            totalBytes={stats?.total_size_bytes ?? 1}
          />
        </div>
        <div className="md:col-span-2 grid grid-cols-2 gap-6">
          <StatCard label="Files indexed" value={stats?.total_files ?? 0} />
          <StatCard label="Total size" value={formatBytes(stats?.total_size_bytes ?? 0)} />
          <StatCard label="Duplicate files pending" value={stats?.pending_duplicate_files ?? 0} accent="clay" />
          <StatCard label="Flagged files" value={stats?.flagged_files ?? 0} accent="clay" />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: "clay" }) {
  return (
    <div className="bg-white border border-line rounded-2xl p-6">
      <p className="font-body text-xs uppercase tracking-wide text-mist mb-2">{label}</p>
      <p className={`font-display text-3xl font-semibold ${accent === "clay" ? "text-clay" : "text-ink"}`}>{value}</p>
    </div>
  );
}
