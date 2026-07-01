import { useEffect, useState } from "react";
import { useUser } from "@/lib/clerk.jsx";
import { Link } from "react-router-dom";
import { Briefcase, Upload, Search, BarChart3, TrendingUp, Users, Zap, ArrowRight, CheckCircle2 } from "lucide-react";
import { StatCard, Card, Skeleton } from "@/components/ui/Card.jsx";
import { jobAPI, aiAPI } from "@/lib/services.js";

export default function RecruiterDashboard() {
  const { user } = useUser();
  const [jobs, setJobs] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      jobAPI.getAll({ limit: 5 }).then(r => setJobs(Array.isArray(r.data.data) ? r.data.data : r.data.data?.jobs || [])),
      aiAPI.status().then(r => setAiStatus(r.data.status)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const quickActions = [
    { label: "Post a Job", desc: "Create and publish a new job", icon: Briefcase, to: "/recruiter/jobs", color: "primary" },
    { label: "Upload Resumes", desc: "Single, bulk or ZIP upload", icon: Upload, to: "/recruiter/upload", color: "emerald" },
    { label: "Search Candidates", desc: "Semantic AI-powered search", icon: Search, to: "/recruiter/search", color: "amber" },
    { label: "View Rankings", desc: "AI hybrid candidate rankings", icon: BarChart3, to: "/recruiter/ranking", color: "rose" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Welcome back, {user?.firstName} 👋</h1>
          <p className="text-surface-400 text-sm mt-1">Here's what's happening on HireLattice today</p>
        </div>
        <Link to="/recruiter/jobs" className="btn-primary flex items-center gap-2 text-sm">
          <Briefcase className="w-4 h-4" /> Post Job
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          <>
            <StatCard label="Active Jobs" value={jobs.filter(j => j.status === "ACTIVE").length} icon={Briefcase} color="primary" trend="Live postings" />
            <StatCard label="Total Jobs" value={jobs.length} icon={TrendingUp} color="emerald" trend="All time" />
            <StatCard label="AI Status" value={aiStatus?.gemini ? "Online" : "—"} icon={Zap} color="amber" trend="Gemini primary" />
            <StatCard label="Vector DB" value={aiStatus?.qdrant ? "Online" : "—"} icon={Users} color="rose" trend="Qdrant ready" />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-surface-300 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map(({ label, desc, icon: Icon, to, color }) => {
            const colors = {
              primary: { bg: "bg-primary-500/10", text: "text-primary-400", border: "hover:border-primary-500/40" },
              emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "hover:border-emerald-500/40" },
              amber: { bg: "bg-amber-500/10", text: "text-amber-400", border: "hover:border-amber-500/40" },
              rose: { bg: "bg-rose-500/10", text: "text-rose-400", border: "hover:border-rose-500/40" },
            };
            const c = colors[color];
            return (
              <Link key={label} to={to} className={`card p-5 flex flex-col gap-3 transition-all duration-200 border border-surface-800 ${c.border} group`}>
                <div className={`w-10 h-10 ${c.bg} rounded-xl flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${c.text}`} />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{label}</p>
                  <p className="text-xs text-surface-500 mt-0.5">{desc}</p>
                </div>
                <ArrowRight className={`w-4 h-4 ${c.text} opacity-0 group-hover:opacity-100 transition-opacity`} />
              </Link>
            );
          })}
        </div>
      </div>

      {/* AI Services Status */}
      <Card>
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary-400" /> AI Services Status
        </h2>
        {aiStatus ? (
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(aiStatus).map(([key, ok]) => (
              <div key={key} className="flex items-center gap-3 p-3 bg-surface-800 rounded-xl">
                <CheckCircle2 className={`w-4 h-4 ${ok ? "text-emerald-400" : "text-red-400"}`} />
                <div>
                  <p className="text-sm font-medium text-white capitalize">{key}</p>
                  <p className={`text-xs ${ok ? "text-emerald-400" : "text-red-400"}`}>{ok ? "Online" : "Offline"}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {["Gemini", "Groq", "Qdrant"].map(s => <Skeleton key={s} className="h-16 rounded-xl" />)}
          </div>
        )}
      </Card>

      {/* Recent Jobs */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Recent Jobs</h2>
          <Link to="/recruiter/jobs" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">{Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-8">
            <Briefcase className="w-8 h-8 text-surface-600 mx-auto mb-2" />
            <p className="text-surface-400 text-sm">No jobs yet. <Link to="/recruiter/jobs" className="text-primary-400">Post your first job →</Link></p>
          </div>
        ) : (
          <div className="space-y-2">
            {jobs.slice(0, 5).map(job => (
              <Link key={job.id} to={`/recruiter/jobs/${job.id}`} className="flex items-center justify-between p-3 bg-surface-800 hover:bg-surface-700 rounded-xl transition-all group">
                <div>
                  <p className="text-sm font-medium text-white">{job.title}</p>
                  <p className="text-xs text-surface-500">{job.department || "General"} • {job.location || "Remote"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${job.status === "ACTIVE" ? "badge-success" : "badge-gray"}`}>{job.status}</span>
                  <ArrowRight className="w-4 h-4 text-surface-600 group-hover:text-surface-400 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
