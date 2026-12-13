import { Routes, Route, Link } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import ScanReport from "./pages/ScanReport";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";

function PageNotFound() {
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

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/scan/:id" element={<ScanReport />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/history" element={<History />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
