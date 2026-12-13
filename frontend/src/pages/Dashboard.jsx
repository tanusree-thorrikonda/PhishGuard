import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Search,
  AlertTriangle,
  ShieldAlert,
  Activity,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getScanStats, getScanHistory } from "../services/api";

const COLORS = ["#10b981", "#f59e0b", "#ef4444"];

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_scans: 0,
    low_risk: 0,
    suspicious: 0,
    high_risk: 0,
    average_risk_score: 0,
  });
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([getScanStats(), getScanHistory()])
      .then(([statsData, historyData]) => {
        if (!active) return;
        setStats(statsData);
        setRecentScans(historyData.scans || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.error || "Failed to load dashboard metrics from backend.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsData, historyData] = await Promise.all([
        getScanStats(),
        getScanHistory(),
      ]);
      setStats(statsData);
      setRecentScans(historyData.scans || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load dashboard metrics from backend.");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total URLs Scanned",
      value: stats.total_scans,
      icon: Search,
      iconClass: "bg-sky-500/15 text-sky-400 border border-sky-500/30",
    },
    {
      title: "Low Risk",
      value: stats.low_risk,
      icon: ShieldCheck,
      iconClass: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
    },
    {
      title: "Suspicious",
      value: stats.suspicious,
      icon: AlertTriangle,
      iconClass: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
    },
    {
      title: "High Risk",
      value: stats.high_risk,
      icon: ShieldAlert,
      iconClass: "bg-red-500/15 text-red-400 border border-red-500/30",
    },
  ];

  const riskData = [
    { name: "Low Risk", value: stats.low_risk },
    { name: "Suspicious", value: stats.suspicious },
    { name: "High Risk", value: stats.high_risk },
  ];

  const hasData = stats.total_scans > 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">PhishGuard Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time security analytics and live database metrics
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 text-sm bg-slate-900 border border-slate-700 text-slate-200 px-3.5 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition cursor-pointer"
            title="Refresh statistics"
          >
            <RefreshCw className={`w-4 h-4 text-emerald-400 ${loading ? "animate-spin" : ""}`} />
            <span className="font-medium">Refresh</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 text-emerald-400 font-semibold text-sm bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded-lg">
            <ShieldCheck className="w-4 h-4" />
            <span>Live Metrics</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/15 border border-red-500/40 text-red-300 text-sm">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4 shadow-sm"
            >
              <div className={`p-3 rounded-lg shrink-0 ${item.iconClass}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-slate-400">{item.title}</p>
                <p className="text-2xl font-extrabold text-white mt-0.5">
                  {loading ? "..." : item.value}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Risk Distribution</h2>
            <span className="text-xs text-slate-400">
              Avg Score: <strong className="text-slate-200">{stats.average_risk_score}/100</strong>
            </span>
          </div>

          {hasData ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={riskData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, value }) => (value > 0 ? `${name}: ${value}` : "")}
                >
                  {riskData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "0.5rem",
                    color: "#f8fafc",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 text-sm">
              <p>No URL scan data in database yet.</p>
              <Link to="/" className="text-emerald-400 hover:underline mt-2">
                Scan your first URL &rarr;
              </Link>
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Scan Activity</h2>
            <Link to="/history" className="text-xs font-medium text-emerald-400 hover:text-emerald-300">
              View all history &rarr;
            </Link>
          </div>

          {recentScans.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400 text-sm">
              <p>No recent scans to display.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {recentScans.slice(0, 5).map((scan) => {
                const statusColor =
                  scan.status === "High Risk"
                    ? "text-red-400"
                    : scan.status === "Suspicious"
                    ? "text-amber-400"
                    : "text-emerald-400";

                return (
                  <div
                    key={scan.scan_id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs sm:text-sm text-slate-200 truncate">
                        {scan.url}
                      </p>
                      <span className={`text-xs font-semibold ${statusColor}`}>
                        {scan.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-slate-200">
                        {scan.risk_score}/100
                      </span>
                      <Link
                        to={`/scan/${scan.scan_id}`}
                        className="text-slate-400 hover:text-emerald-400 transition"
                        title="View Scan Report"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-500 pt-2">
        <Activity className="w-4 h-4 text-emerald-400" />
        <span>PhishGuard Security Monitoring System • SQLite Live Connection</span>
      </div>
    </div>
  );
}
