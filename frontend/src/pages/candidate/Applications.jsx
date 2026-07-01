import { Briefcase, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { EmptyState } from "@/components/ui/Card.jsx";
import { Link } from "react-router-dom";
import Button from "@/components/ui/Button.jsx";

export default function CandidateApplications() {
  // Applications will be populated once the application module is wired
  const applications = [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">My Applications</h1>
        <p className="text-surface-400 text-sm mt-1">Track all your job applications and their status</p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications yet"
          description="Once you apply to jobs, they will appear here with real-time status updates"
          action={
            <Link to="/candidate/resume">
              <Button className="flex items-center gap-2">Upload Resume to Get Started</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div key={app.id} className="card p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-primary-400" />
                </div>
                <div>
                  <p className="font-semibold text-white">{app.jobTitle}</p>
                  <p className="text-sm text-surface-400">{app.company}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-xs text-surface-500">
                  <Clock className="w-3.5 h-3.5" /> {app.appliedAt}
                </span>
                <span className={`badge ${app.status === "ACCEPTED" ? "badge-success" : app.status === "REJECTED" ? "badge-danger" : "badge-warning"}`}>
                  {app.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
