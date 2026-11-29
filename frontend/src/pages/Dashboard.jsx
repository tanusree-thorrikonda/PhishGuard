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
import "./Dashboard.css";

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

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

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError("");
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

  useEffect(() => {
    loadDashboardData();
  }, []);

  const statCards = [
    {
      title: "Total URLs Scanned",
      value: stats.total_scans,
      icon: Search,
      color: "blue",
    },
    {
      title: "Low Risk",
      value: stats.low_risk,
      icon: ShieldCheck,
      color: "green",
    },
    {
      title: "Suspicious",
      value: stats.suspicious,
      icon: AlertTriangle,
      color: "orange",
    },
    {
      title: "High Risk",
      value: stats.high_risk,
      icon: ShieldAlert,
      color: "red",
    },
  ];

  const riskData = [
    { name: "Low Risk", value: stats.low_risk },
    { name: "Suspicious", value: stats.suspicious },
    { name: "High Risk", value: stats.high_risk },
  ];

  const hasData = stats.total_scans > 0;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>PhishGuard Dashboard</h1>
          <p>Real-time security analytics and live database metrics</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center gap-2 text-sm bg-white border border-slate-200 px-3 py-2 rounded-lg hover:bg-slate-50 transition cursor-pointer"
            title="Refresh statistics"
          >
            <RefreshCw className={`w-4 h-4 text-slate-600 ${loading ? "animate-spin" : ""}`} />
            <span className="text-slate-700 font-medium">Refresh</span>
          </button>
          <div className="dashboard-logo">
            <ShieldCheck size={28} />
            <span>PhishGuard</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-100 border border-red-300 text-red-700 text-sm">
          {error}
        </div>
      )}

      <section className="stats-grid">
        {statCards.map((item, index) => {
          const Icon = item.icon;
          return (
            <div className="stat-card" key={index}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={25} />
              </div>
              <div>
                <p>{item.title}</p>
                <h2>{loading ? "..." : item.value}</h2>
              </div>
            </div>
          );
        })}
      </section>

      <section className="dashboard-content">
        <div className="chart-card">
          <h2>Risk Distribution</h2>
          {hasData ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={riskData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, value }) => (value > 0 ? `${name}: ${value}` : "")}
                >
                  {riskData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 text-sm">
              <p>No URL scan data in database yet.</p>
              <Link to="/" className="text-blue-600 hover:underline mt-2">
                Scan your first URL &rarr;
              </Link>
            </div>
          )}
        </div>

        <div className="recent-card">
          <div className="flex justify-between items-center mb-3">
            <h2>Recent Scan Activity</h2>
            <Link to="/history" className="text-xs text-blue-600 hover:underline">
              View all history &rarr;
            </Link>
          </div>

          {recentScans.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400 text-sm">
              <p>No recent scans to display.</p>
            </div>
          ) : (
            recentScans.slice(0, 5).map((scan) => (
              <div className="scan-item" key={scan.scan_id}>
                <div className="min-w-0 pr-2">
                  <p className="scan-url truncate">{scan.url}</p>
                  <span className={`status ${scan.status.toLowerCase().replace(" ", "-")}`}>
                    {scan.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <strong>{scan.risk_score}/100</strong>
                  <Link
                    to={`/scan/${scan.scan_id}`}
                    className="text-slate-400 hover:text-blue-600 transition"
                    title="View Scan Report"
                  >
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <footer className="dashboard-footer">
        <Activity size={18} />
        <span>PhishGuard Security Monitoring System • SQLite Live Connection</span>
      </footer>
    </div>
  );
}
