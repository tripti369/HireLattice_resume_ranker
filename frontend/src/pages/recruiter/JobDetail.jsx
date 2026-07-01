import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Briefcase, MapPin, Clock, BarChart3, Search, Zap } from "lucide-react";
import { useJobStore } from "@/store/jobStore.js";
import { Card, Badge, Skeleton } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import { formatDate } from "@/lib/utils.js";
import toast from "react-hot-toast";

export default function RecruiterJobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedJob, loading, fetchJob } = useJobStore();

  useEffect(() => { fetchJob(id); }, [id]);

  if (loading) return (
    <div className="space-y-4 animate-fade-in">
      <Skeleton className="h-8 w-48 rounded-xl" />
      <Skeleton className="h-48 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
    </div>
  );

  if (!selectedJob) return (
    <div className="text-center py-16">
      <p className="text-surface-400">Job not found</p>
      <Link to="/recruiter/jobs" className="text-primary-400 text-sm mt-2 block">← Back to Jobs</Link>
    </div>
  );

  const job = selectedJob;
  const profile = job.aiProfile;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-surface-800 hover:bg-surface-700 text-surface-400 hover:text-white transition-all">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">{job.title}</h1>
          <div className="flex items-center gap-3 mt-1">
            {job.department && <span className="flex items-center gap-1 text-xs text-surface-500"><Briefcase className="w-3 h-3" />{job.department}</span>}
            {job.location && <span className="flex items-center gap-1 text-xs text-surface-500"><MapPin className="w-3 h-3" />{job.location}</span>}
            <span className="flex items-center gap-1 text-xs text-surface-500"><Clock className="w-3 h-3" />{formatDate(job.createdAt)}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={job.status === "ACTIVE" ? "success" : "gray"}>{job.status}</Badge>
          <Link to={`/recruiter/ranking?jobId=${job.id}`}>
            <Button className="flex items-center gap-2 text-sm">
              <BarChart3 className="w-4 h-4" /> Rank Candidates
            </Button>
          </Link>
          <Link to={`/recruiter/search?jobId=${job.id}`}>
            <Button variant="secondary" className="flex items-center gap-2 text-sm">
              <Search className="w-4 h-4" /> Search
            </Button>
          </Link>
        </div>
      </div>

      {/* Description */}
      <Card>
        <h2 className="text-base font-semibold text-white mb-3">Job Description</h2>
        <p className="text-surface-300 text-sm leading-relaxed whitespace-pre-wrap">{job.description}</p>
      </Card>

      {/* AI Profile */}
      {profile ? (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">AI-Extracted Profile</h2>
            <Badge variant="primary">AI Parsed</Badge>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {profile.requiredSkills?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-2">Required Skills</p>
                <div className="flex flex-wrap gap-2">
                  {profile.requiredSkills.map(s => <span key={s} className="badge-primary">{s}</span>)}
                </div>
              </div>
            )}
            {profile.preferredSkills?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-2">Preferred Skills</p>
                <div className="flex flex-wrap gap-2">
                  {profile.preferredSkills.map(s => <span key={s} className="badge badge-gray">{s}</span>)}
                </div>
              </div>
            )}
            {profile.experienceRequired && (
              <div>
                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-2">Experience Required</p>
                <p className="text-sm text-surface-200">{profile.experienceRequired}</p>
              </div>
            )}
            {profile.educationRequired && (
              <div>
                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-2">Education</p>
                <p className="text-sm text-surface-200">{profile.educationRequired}</p>
              </div>
            )}
            {profile.keywords?.length > 0 && (
              <div className="md:col-span-2">
                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-2">Keywords</p>
                <div className="flex flex-wrap gap-2">
                  {profile.keywords.map(k => <span key={k} className="badge badge-warning">{k}</span>)}
                </div>
              </div>
            )}
          </div>
        </Card>
      ) : (
        <Card>
          <div className="flex items-center gap-2 text-surface-400">
            <Zap className="w-4 h-4" />
            <p className="text-sm">AI profile not yet generated for this job.</p>
          </div>
        </Card>
      )}
    </div>
  );
}
