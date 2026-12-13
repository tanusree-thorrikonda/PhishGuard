
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle,
  ShieldX,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Database
} from "lucide-react";

export default function ScanResultCard({ result, showDetailsLink = true }) {
  if (!result) return null;

  const threat = result.threat_intelligence;
  const isKnownThreat = threat?.is_threat === true;

  const badgeStyle = isKnownThreat || result.status === "High Risk"
    ? "bg-red-500/15 text-red-400 border-red-500/40"
    : result.status === "Suspicious"
      ? "bg-amber-500/15 text-amber-400 border-amber-500/40"
      : "bg-emerald-500/15 text-emerald-400 border-emerald-500/40";

  const scoreColor =
    result.status === "High Risk"
      ? "text-red-400"
      : result.status === "Suspicious"
        ? "text-amber-400"
        : "text-emerald-400";

  const finalStatusLabel = isKnownThreat
    ? "High Risk – Known Threat Detected"
    : result.status;

  return (
    <div className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 shadow-lg">

      {/* Known Threat Warning Banner */}
      {isKnownThreat && (
        <div className="mb-6 flex items-start gap-3 bg-red-500/15 border border-red-500/40 text-red-300 rounded-lg p-4">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-300 text-sm sm:text-base">
              High Risk – Known Threat Detected
            </p>
            <p className="text-xs sm:text-sm text-red-200/90 mt-0.5">
              This URL matched a known malicious domain in Threat Intelligence. Do not visit or enter credentials even if the static heuristic score is low.
            </p>
          </div>
        </div>
      )}

      {/* Analyzed URL and Risk Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Analyzed Target
          </p>

          <p className="text-base sm:text-lg font-mono text-white break-all mt-1">
            {result.url}
          </p>

          <p className="text-sm text-slate-400 mt-1 break-all">
            Domain:{" "}
            <span className="text-slate-200 font-medium">
              {result.domain}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-400">Heuristic Risk Score</p>
            <p className={`text-2xl sm:text-3xl font-extrabold ${scoreColor}`}>
              {result.risk_score}/100
            </p>
            {isKnownThreat && (
              <p className="text-xs text-slate-400 mt-0.5">
                Heuristic Status: {result.status}
              </p>
            )}
          </div>

          <span className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold border ${badgeStyle} shrink-0`}>
            {finalStatusLabel}
          </span>
        </div>
      </div>

      {/* Phishing Indicators */}
      <div className="mt-6">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
          Detected Phishing Indicators ({result.indicators?.length || 0})
        </h3>

        {!result.indicators || result.indicators.length === 0 ? (
          <div className="flex items-center gap-3 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 text-sm">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>
              No obvious heuristic phishing indicators were triggered for this URL string.
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            {result.indicators.map((item, idx) => {
              const isLegacyString = typeof item === "string";
              const ruleTitle = isLegacyString ? item : item?.rule || "Detected Indicator";
              const ruleDesc = isLegacyString ? "Recorded indicator from an earlier scan." : item?.description;
              const severity = isLegacyString ? "Medium" : item?.severity;
              const points = isLegacyString ? null : item?.points;

              return (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 sm:p-4 flex items-start justify-between gap-3 sm:gap-4"
                >
                  <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                    {severity === "High" ? (
                      <ShieldX className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    )}

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-100 text-sm sm:text-base break-words">
                        {ruleTitle}
                      </p>

                      {ruleDesc && (
                        <p className="text-xs sm:text-sm text-slate-400 mt-0.5 break-words">
                          {ruleDesc}
                        </p>
                      )}
                    </div>
                  </div>

                  {typeof points === "number" && (
                    <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2 sm:px-2.5 py-1 rounded shrink-0">
                      +{points} pts
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Threat Intelligence Analysis */}
      <div className="mt-6 pt-5 border-t border-slate-800">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-400" />
          Threat Intelligence Analysis
        </h3>

        {!threat || threat.checked !== true || typeof threat.is_threat !== "boolean" ? (
          <div className="flex items-start gap-3 bg-slate-950 border border-slate-800 rounded-lg p-4">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />

            <div>
              <p className="font-semibold text-amber-400 text-sm">
                Threat Intelligence Check Unavailable
              </p>

              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {threat?.message || "Threat intelligence information is not available for this scan."}
              </p>

              <p className="text-xs text-slate-500 mt-2">
                Provider: {threat?.provider || "Not available"}
              </p>
            </div>
          </div>
        ) : threat.is_threat ? (
          <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />

            <div>
              <p className="font-semibold text-red-400 text-sm sm:text-base">
                Known Threat Detected
              </p>

              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {threat.message}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                Provider: {threat.provider}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />

            <div>
              <p className="font-semibold text-emerald-400 text-sm sm:text-base">
                No Known Threat Found
              </p>

              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {threat.message}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                Provider: {threat.provider}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Safety Recommendations */}
      {result.recommendations && result.recommendations.length > 0 && (
        <div className="mt-6 pt-5 border-t border-slate-800">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Safety Recommendations</span>
          </h3>

          <ul className="space-y-2">
            {result.recommendations.map((rec, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300"
              >
                <span className="text-emerald-400 font-bold">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* View Detailed Report Link */}
      {showDetailsLink && result.scan_id && (
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <span className="text-xs text-slate-500">
            Scan ID: #{result.scan_id}
          </span>

          <Link
            to={`/scan/${result.scan_id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300"
          >
            <span>View Detailed Scan Report</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

    </div>
  );
}
