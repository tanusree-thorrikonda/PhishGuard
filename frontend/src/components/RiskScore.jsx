function RiskScore({ score = 0, indicators = [] }) {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));

  let status = "Low Risk";
  let statusTextClass = "text-emerald-400";
  let barColor = "#10b981";

  if (safeScore >= 65) {
    status = "High Risk";
    statusTextClass = "text-red-400";
    barColor = "#ef4444";
  } else if (safeScore >= 30) {
    status = "Suspicious";
    statusTextClass = "text-amber-400";
    barColor = "#f59e0b";
  }

  return (
    <div className="bg-slate-900 border border-slate-800 text-slate-100 p-6 rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-4">URL Risk Analysis</h2>

      <div className="flex justify-between items-center mb-3">
        <p className="text-3xl font-bold">{safeScore}/100</p>
        <span className={`font-semibold ${statusTextClass}`}>{status}</span>
      </div>

      <div className="w-full bg-slate-800 rounded-full h-3 mb-5">
        <div
          className="h-3 rounded-full transition-all"
          style={{
            width: `${safeScore}%`,
            backgroundColor: barColor,
          }}
        />
      </div>

      <h3 className="font-semibold text-slate-200 mb-2">Detected Indicators</h3>

      {indicators.length > 0 ? (
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-300">
          {indicators.map((item, index) => (
            <li key={index}>
              {typeof item === "string"
                ? item
                : item?.rule || item?.description || "Indicator"}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-400 text-sm">No suspicious indicators detected.</p>
      )}
    </div>
  );
}

export default RiskScore;
