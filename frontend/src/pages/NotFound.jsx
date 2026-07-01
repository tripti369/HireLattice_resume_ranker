import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-950 flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 bg-primary-600/20 rounded-2xl flex items-center justify-center mb-6">
        <Zap className="w-8 h-8 text-primary-400" />
      </div>
      <h1 className="text-6xl font-extrabold text-white mb-3">404</h1>
      <p className="text-xl text-surface-400 mb-8">Page not found</p>
      <Link to="/" className="btn-primary px-6 py-3">Go Home</Link>
    </div>
  );
}
