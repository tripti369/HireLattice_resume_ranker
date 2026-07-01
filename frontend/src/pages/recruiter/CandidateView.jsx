import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Mail, Phone, MapPin, Linkedin, FileText, Zap, Briefcase, GraduationCap, Code, Award } from "lucide-react";
import { candidateAPI, resumeAPI } from "@/lib/services.js";
import { Card, Skeleton, Badge } from "@/components/ui/Card.jsx";
import { getInitials, formatDate } from "@/lib/utils.js";

export default function RecruiterCandidateView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [resume, setResume] = useState(null);
  const [aiProfile, setAiProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      candidateAPI.getById(id).then(r => setProfile(r.data.data)),
    ]).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="space-y-4 animate-fade-in">
      <Skeleton className="h-8 w-32 rounded-xl" />
      <Skeleton className="h-40 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );

  if (!profile) return (
    <div className="text-center py-16">
      <p className="text-surface-400">Candidate not found</p>
    </div>
  );

  const ai = profile.aiProfile || aiProfile;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-surface-800 hover:bg-surface-700 text-surface-400 hover:text-white transition-all">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-white">Candidate Profile</h1>
      </div>

      {/* Profile Card */}
      <Card>
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
            {getInitials(profile.firstName, profile.lastName)}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">{profile.firstName} {profile.lastName}</h2>
            {ai?.seniorityLevel && <p className="text-primary-400 text-sm font-medium mt-0.5">{ai.seniorityLevel}</p>}
            <div className="flex flex-wrap gap-4 mt-3">
              {profile.email && <span className="flex items-center gap-1.5 text-sm text-surface-400"><Mail className="w-4 h-4" />{profile.email}</span>}
              {profile.phone && <span className="flex items-center gap-1.5 text-sm text-surface-400"><Phone className="w-4 h-4" />{profile.phone}</span>}
              {profile.location && <span className="flex items-center gap-1.5 text-sm text-surface-400"><MapPin className="w-4 h-4" />{profile.location}</span>}
              {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-primary-400 hover:text-primary-300"><Linkedin className="w-4 h-4" />LinkedIn</a>}
            </div>
          </div>
          {ai?.totalExperienceYears > 0 && (
            <div className="text-right flex-shrink-0">
              <p className="text-3xl font-extrabold text-white">{ai.totalExperienceYears}</p>
              <p className="text-xs text-surface-500">years exp.</p>
            </div>
          )}
        </div>
        {ai?.summary && (
          <div className="mt-4 pt-4 border-t border-surface-800">
            <p className="text-sm text-surface-300 leading-relaxed">{ai.summary}</p>
          </div>
        )}
      </Card>

      {/* Skills */}
      {ai?.skills?.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Code className="w-4 h-4 text-primary-400" />
            <h3 className="text-base font-semibold text-white">Skills</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {ai.skills.map(s => <span key={typeof s === "string" ? s : s.name} className="badge-primary">{typeof s === "string" ? s : s.name}</span>)}
          </div>
        </Card>
      )}

      {/* Experience */}
      {ai?.experience?.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Briefcase className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-semibold text-white">Experience</h3>
          </div>
          <div className="space-y-4">
            {ai.experience.map((exp, i) => (
              <div key={i} className="p-4 bg-surface-800 rounded-xl">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-white">{exp.title || exp.role}</p>
                    <p className="text-sm text-primary-400">{exp.company}</p>
                  </div>
                  <span className="text-xs text-surface-500">{exp.startDate} — {exp.endDate || "Present"}</span>
                </div>
                {exp.description && <p className="text-sm text-surface-400 mt-2">{exp.description}</p>}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Education */}
      {ai?.education?.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="w-4 h-4 text-amber-400" />
            <h3 className="text-base font-semibold text-white">Education</h3>
          </div>
          <div className="space-y-3">
            {ai.education.map((edu, i) => (
              <div key={i} className="p-4 bg-surface-800 rounded-xl flex items-start justify-between">
                <div>
                  <p className="font-medium text-white">{edu.degree}</p>
                  <p className="text-sm text-surface-400">{edu.institution || edu.school}</p>
                  {edu.field && <p className="text-xs text-surface-500">{edu.field}</p>}
                </div>
                <span className="text-xs text-surface-500">{edu.year || edu.graduationYear}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Certifications */}
      {ai?.certifications?.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-rose-400" />
            <h3 className="text-base font-semibold text-white">Certifications</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {ai.certifications.map((c, i) => <span key={i} className="badge badge-warning">{typeof c === "string" ? c : c.name}</span>)}
          </div>
        </Card>
      )}
    </div>
  );
}
