import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useUser } from "@/lib/clerk.jsx";
import { FileText, User, ClipboardList, ArrowRight, CheckCircle2, Zap, Upload } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore.js";
import { StatCard, Card, Skeleton, Badge } from "@/components/ui/Card.jsx";
import { formatDate } from "@/lib/utils.js";

export default function CandidateDashboard() {
  const { user } = useUser();
  const { myResume, aiProfile, loading, fetchMyResume } = useResumeStore();

  useEffect(() => { fetchMyResume(); }, []);

  const quickActions = [
    { label: "Upload Resume", desc: "Add or replace your resume", icon: Upload, to: "/candidate/resume", color: "emerald" },
    { label: "Edit Profile", desc: "Update your information", icon: User, to: "/candidate/profile", color: "primary" },
    { label: "Applications", desc: "Track your job applications", icon: ClipboardList, to: "/candidate/applications", color: "amber" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome, {user?.firstName} 👋</h1>
        <p className="text-surface-400 text-sm mt-1">Manage your profile and track your job applications</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Resume Status" value={myResume?.status || "None"} icon={FileText} color="emerald"
          trend={myResume ? formatDate(myResume.createdAt) : "No resume yet"} />
        <StatCard label="AI Profile" value={aiProfile ? "Ready" : "Pending"} icon={Zap} color="primary"
          trend={aiProfile ? "Parsed by Gemini" : "Upload resume first"} />
        <StatCard label="Profile" value={user?.firstName ? "Active" : "Incomplete"} icon={User} color="amber"
          trend="Keep it updated" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-4">
        {quickActions.map(({ label, desc, icon: Icon, to, color }) => {
          const colors = {
            emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "hover:border-emerald-500/40" },
            primary: { bg: "bg-primary-500/10", text: "text-primary-400", border: "hover:border-primary-500/40" },
            amber: { bg: "bg-amber-500/10", text: "text-amber-400", border: "hover:border-amber-500/40" },
          };
          const c = colors[color];
          return (
            <Link key={label} to={to} className={`card p-5 flex flex-col gap-3 border border-surface-800 ${c.border} transition-all group`}>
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

      {/* AI Profile Preview */}
      {loading ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : aiProfile ? (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">Your AI Profile</h2>
            <Badge variant="primary">Gemini Parsed</Badge>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {aiProfile.topSkills?.length > 0 && (
              <div>
                <p className="text-xs text-surface-500 uppercase tracking-wider mb-2">Top Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {aiProfile.topSkills.slice(0, 5).map(s => <span key={s} className="badge-primary text-xs">{s}</span>)}
                </div>
              </div>
            )}
            {aiProfile.totalExperienceYears > 0 && (
              <div>
                <p className="text-xs text-surface-500 uppercase tracking-wider mb-2">Experience</p>
                <p className="text-2xl font-bold text-white">{aiProfile.totalExperienceYears} <span className="text-sm font-normal text-surface-400">years</span></p>
              </div>
            )}
            {aiProfile.seniorityLevel && (
              <div>
                <p className="text-xs text-surface-500 uppercase tracking-wider mb-2">Seniority</p>
                <Badge variant="success">{aiProfile.seniorityLevel}</Badge>
              </div>
            )}
          </div>
          {aiProfile.summary && (
            <div className="mt-4 pt-4 border-t border-surface-800">
              <p className="text-sm text-surface-400 leading-relaxed">{aiProfile.summary}</p>
            </div>
          )}
        </Card>
      ) : (
        <Card className="border border-dashed border-surface-700">
          <div className="text-center py-6">
            <Zap className="w-8 h-8 text-surface-600 mx-auto mb-3" />
            <p className="text-surface-300 font-medium mb-1">No AI Profile Yet</p>
            <p className="text-sm text-surface-500 mb-4">Upload your resume to generate your AI-powered profile</p>
            <Link to="/candidate/resume" className="btn-primary text-sm px-5 py-2.5 inline-flex items-center gap-2">
              <Upload className="w-4 h-4" /> Upload Resume
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
