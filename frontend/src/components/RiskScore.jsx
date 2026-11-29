
import React from "react";

function RiskScore({ score = 0, indicators = [] }) {
    const safeScore = Math.min(100, Math.max(0, Number(score) || 0));

    let status = "Low Risk";
    let color = "green";

    if (safeScore > 60) {
        status = "High Risk";
        color = "red";
    } else if (safeScore > 30) {
        status = "Suspicious";
        color = "orange";
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-bold mb-4">
                URL Risk Analysis
            </h2>

            <div className="flex justify-between items-center mb-3">
                <p className="text-3xl font-bold">
                    {safeScore}/100
                </p>

                <span className={`font-semibold text-${color}-600`}>
                    {status}
                </span>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-3 mb-5">
                <div
                    className="h-3 rounded-full"
                    style={{
                        width: `${safeScore}%`,
                        backgroundColor:
                            color === "red"
                                ? "#dc2626"
                                : color === "orange"
                                    ? "#ea580c"
                                    : "#16a34a"
                    }}
                />
            </div>

            <h3 className="font-semibold mb-2">
                Detected Indicators
            </h3>

            {indicators.length > 0 ? (
                <ul className="list-disc pl-5 space-y-2">
                    {indicators.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-500">
                    No suspicious indicators detected.
                </p>
            )}
        </div>
    );
}

export default RiskScore;
