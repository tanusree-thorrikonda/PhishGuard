import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Globe, Lock, Calendar, Hash } from "lucide-react";
import { getScanById } from "../services/api";
import ScanResultCard from "../components/ScanResultCard";

export default function ScanReport() {
  const { id } = useParams();
  const [state, setState] = useState({ loadedId: null, report: null, error: "" });

  useEffect(() => {
    let active = true;

    getScanById(id)
      .then((data) => {
        if (active) {
          setState({ loadedId: id, report: data, error: "" });
        }
      })
      .catch((err) => {
        if (active) {
          setState({
            loadedId: id,
            report: null,
            error: err.response?.data?.error || "Unable to load scan report.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const loading = state.loadedId !== id;
  const { report, error } = state;

  if (loading) {
    return <div className="text-slate-400 text-center py-12 text-sm sm:text-base">Loading detailed scan report...</div>;
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-2 sm:px-0">
        <div className="bg-red-500/15 border border-red-500/40 text-red-300 p-4 rounded-lg text-sm">{error}</div>
        <Link to="/" className="inline-flex items-center gap-2 text-emerald-400 mt-4 text-sm hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Scanner
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-4 transition">
        <ArrowLeft className="w-4 h-4" /> Back to Scanner
      </Link>

      <h1 className="text-xl sm:text-2xl font-bold text-white">Detailed Security Scan Report</h1>
      <p className="text-slate-400 text-xs sm:text-sm mt-1">Full structural breakdown and heuristic rule evaluation.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-6">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 sm:p-4 flex items-center gap-3">
          <Hash className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Report ID</p>
            <p className="font-mono text-white text-sm sm:text-base">#{report.scan_id}</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 sm:p-4 flex items-center gap-3">
          <Globe className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Extracted Domain</p>
            <p className="font-mono text-white text-sm sm:text-base truncate">{report.domain}</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 sm:p-4 flex items-center gap-3">
          <Lock className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Protocol & Path</p>
            <p className="font-mono text-white text-sm sm:text-base truncate">
              {(report.scheme || "").toUpperCase()} • {report.path || "/"}
            </p>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 sm:p-4 flex items-center gap-3">
          <Calendar className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Scanned Timestamp (UTC)</p>
            <p className="font-mono text-white text-xs sm:text-sm truncate">{report.scanned_at}</p>
          </div>
        </div>
      </div>

      <ScanResultCard result={report} showDetailsLink={false} />
    </div>
  );
}
