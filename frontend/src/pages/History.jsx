import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History as HistoryIcon, ArrowRight } from "lucide-react";
import { getScanHistory } from "../services/api";

export default function History() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getScanHistory();
        setScans(data.scans || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load scan history.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <HistoryIcon className="w-6 h-6 text-emerald-400" />
        <h1 className="text-2xl font-bold text-white">Scan History</h1>
      </div>

      {loading && <div className="text-slate-400 text-center py-8">Loading history...</div>}

      {error && (
        <div className="bg-red-500/15 border border-red-500/40 text-red-300 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {!loading && !error && scans.length === 0 && (
        <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-xl">
          <p className="text-slate-400">No URL scans recorded yet.</p>
          <Link to="/" className="inline-block mt-3 text-sm text-emerald-400 hover:underline">
            Scan your first URL
          </Link>
        </div>
      )}

      {!loading && scans.length > 0 && (
        <div className="space-y-3">
          {scans.map((scan) => {
            const badgeClass =
              scan.status === "High Risk"
                ? "bg-red-500/15 text-red-400 border-red-500/30"
                : scan.status === "Suspicious"
                ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";

            return (
              <div
                key={scan.scan_id}
                className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${badgeClass}`}>
                      {scan.status}
                    </span>
                    <span className="text-xs text-slate-500">#{scan.scan_id}</span>
                    <span className="text-xs text-slate-500">• {scan.scanned_at}</span>
                  </div>
                  <p className="font-mono text-white text-sm mt-1 truncate">{scan.url}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-extrabold text-sm text-slate-300">{scan.risk_score}/100</span>
                  <Link
                    to={`/scan/${scan.scan_id}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-emerald-400 hover:text-emerald-300"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
