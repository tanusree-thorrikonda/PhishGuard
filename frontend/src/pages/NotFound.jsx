import { Link } from "react-router-dom";

export default function PageNotFound() {
  return (
    <div className="max-w-xl mx-auto text-center py-16">
      <p className="text-sm font-mono text-emerald-400 uppercase tracking-wider">404</p>
      <h1 className="text-2xl sm:text-3xl font-bold text-white mt-2">Page Not Found</h1>
      <p className="text-slate-400 text-sm mt-2">
        The requested page does not exist in PhishGuard.
      </p>
      <Link
        to="/"
        className="inline-block mt-6 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm px-5 py-2.5 rounded-lg transition"
      >
        Back to URL Scanner
      </Link>
    </div>
  );
}
