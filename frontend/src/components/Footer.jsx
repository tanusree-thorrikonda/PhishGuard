export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 text-xs py-6 px-4 sm:px-6 border-t border-slate-800 mt-auto">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">
        <p className="font-medium text-slate-300">PhishGuard – Static URL Threat Analysis Platform</p>
        <p className="text-slate-500 max-w-xl text-center sm:text-right">
          Disclaimer: Risk scores are heuristic indicators, not guaranteed safety. HTTPS alone does not prove legitimacy.
        </p>
      </div>
    </footer>
  );
}
