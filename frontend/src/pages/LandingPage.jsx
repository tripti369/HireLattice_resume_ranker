import { Link } from "react-router-dom";
import { useUser } from "@/lib/clerk.jsx";
import {
  Zap, Brain, Search, BarChart3, Shield, ArrowRight,
  CheckCircle2, ChevronRight, Star, TrendingUp, Users, Briefcase
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Resume Intelligence",
    description: "Gemini-powered parsing extracts skills, experience, projects, and career timelines from any resume format — PDF, DOCX, or scanned images.",
    color: "primary",
  },
  {
    icon: Search,
    title: "Semantic Search Engine",
    description: "Vector embeddings + Qdrant enable natural language search. Find candidates who understand LLMs even if they never wrote 'LangChain'.",
    color: "emerald",
  },
  {
    icon: BarChart3,
    title: "Hybrid Ranking Engine",
    description: "35% Semantic + 25% Skills + 15% Experience + 10% Behavioral + 15% other signals. No black boxes, full transparency.",
    color: "amber",
  },
  {
    icon: Shield,
    title: "Explainable AI",
    description: "Every ranking includes Strengths, Weaknesses, Missing Skills, and a Recommendation Summary — so recruiters understand why.",
    color: "rose",
  },
];

const stats = [
  { value: "10K+", label: "Resumes Processed" },
  { value: "98%", label: "Parse Accuracy" },
  { value: "<1s", label: "Search Latency" },
  { value: "35%", label: "Semantic Weight" },
];

const pipeline = [
  "Resume Upload", "Text Extraction", "AI Normalization",
  "Duplicate Detection", "Gemini Parsing", "Embedding Generation",
  "Vector Indexing", "Semantic Retrieval", "Hybrid Scoring", "Explainable Output"
];

export default function LandingPage() {
  const { isSignedIn, user } = useUser();
  const role = user?.publicMetadata?.role || "candidate";

  return (
    <div className="min-h-screen bg-surface-950 text-white">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-40 border-b border-surface-800/60 bg-surface-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg">HireLattice</span>
          </div>
          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <Link
                to={role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard"}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/sign-in" className="btn-ghost text-sm">Sign In</Link>
                <Link to="/sign-up" className="btn-primary text-sm">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-950/40 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-300 text-sm mb-6">
            <Star className="w-3.5 h-3.5" />
            AI-Powered Recruitment Intelligence
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6 bg-gradient-to-br from-white via-white to-surface-400 bg-clip-text text-transparent">
            Hire with<br />
            <span className="bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
              Semantic Intelligence
            </span>
          </h1>
          <p className="text-xl text-surface-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            HireLattice replaces keyword matching with deep AI understanding. Upload thousands of resumes, and surface the best candidates with explainable rankings — in seconds.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/sign-up" className="btn-primary text-base px-8 py-3.5 flex items-center gap-2">
              Start for Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/sign-in" className="btn-secondary text-base px-8 py-3.5 flex items-center gap-2">
              Sign In <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-surface-800/60 bg-surface-900/30">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-4xl font-extrabold text-white mb-1">{value}</p>
              <p className="text-sm text-surface-400">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Everything you need to hire smarter</h2>
            <p className="text-surface-400 text-lg max-w-xl mx-auto">Built on Gemini AI, Qdrant vectors, and a hybrid ranking algorithm that combines 7 scoring dimensions.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, description, color }) => {
              const colors = {
                primary: { bg: "bg-primary-500/10", text: "text-primary-400", border: "border-primary-500/20 hover:border-primary-500/40" },
                emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20 hover:border-emerald-500/40" },
                amber: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20 hover:border-amber-500/40" },
                rose: { bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/20 hover:border-rose-500/40" },
              };
              const c = colors[color];
              return (
                <div key={title} className={`card-hover p-6 border ${c.border} transition-all`}>
                  <div className={`w-11 h-11 ${c.bg} rounded-xl flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${c.text}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                  <p className="text-surface-400 text-sm leading-relaxed">{description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pipeline */}
      <section className="py-24 px-6 bg-surface-900/30 border-y border-surface-800/60">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">The Full AI Pipeline</h2>
            <p className="text-surface-400">From raw resume to ranked candidate in one seamless flow</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {pipeline.map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-surface-800 border border-surface-700 px-3 py-2 rounded-xl">
                  <span className="text-xs font-bold text-primary-500">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-sm text-surface-200">{step}</span>
                </div>
                {i < pipeline.length - 1 && <ChevronRight className="w-4 h-4 text-surface-600 flex-shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ranking weights */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Transparent Hybrid Ranking</h2>
            <p className="text-surface-400">Seven scoring dimensions — no black boxes</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: "Semantic Similarity", pct: 35, color: "bg-primary-500" },
              { label: "Skills Match", pct: 25, color: "bg-emerald-500" },
              { label: "Experience", pct: 15, color: "bg-amber-500" },
              { label: "Behavioral Signals", pct: 10, color: "bg-rose-500" },
              { label: "Education", pct: 5, color: "bg-violet-500" },
              { label: "Projects", pct: 5, color: "bg-cyan-500" },
              { label: "Resume Quality", pct: 5, color: "bg-pink-500" },
            ].map(({ label, pct, color }) => (
              <div key={label} className="card p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-surface-300">{label}</span>
                  <span className="text-sm font-bold text-white">{pct}%</span>
                </div>
                <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${pct * 2.5}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="card p-12 border border-primary-500/20 bg-gradient-to-br from-primary-950/40 to-transparent">
            <h2 className="text-4xl font-bold mb-4">Ready to hire smarter?</h2>
            <p className="text-surface-400 mb-8">Join recruiters who use HireLattice to surface the best candidates using AI — not keyword guessing.</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/sign-up?role=recruiter" className="btn-primary px-8 py-3 flex items-center gap-2">
                <Users className="w-4 h-4" /> Join as Recruiter
              </Link>
              <Link to="/sign-up?role=candidate" className="btn-secondary px-8 py-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> Join as Candidate
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-800 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary-600 rounded-md flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold text-surface-300">HireLattice</span>
          </div>
          <p className="text-xs text-surface-500">AI-Powered Candidate Intelligence Platform</p>
        </div>
      </footer>
    </div>
  );
}
