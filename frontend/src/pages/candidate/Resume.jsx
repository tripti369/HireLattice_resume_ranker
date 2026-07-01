import { useEffect, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { FileText, Upload, Trash2, Zap, CheckCircle2, Code, Briefcase, GraduationCap, Award, Loader2 } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore.js";
import { Card, Badge, Skeleton } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import { cn, formatDate } from "@/lib/utils.js";
import toast from "react-hot-toast";

export default function CandidateResume() {
  const { myResume, aiProfile, loading, uploading, fetchMyResume, uploadMyResume, deleteResume } = useResumeStore();

  useEffect(() => { fetchMyResume(); }, []);

  const onDrop = useCallback(async ([file]) => {
    if (!file) return;
    toast.loading("Uploading and processing resume...", { id: "resume" });
    const res = await uploadMyResume(file);
    toast.dismiss("resume");
    if (res.success) {
      toast.success("Resume uploaded and AI processing started!");
      setTimeout(() => fetchMyResume(), 3000);
    } else {
      toast.error(res.error);
    }
  }, [uploadMyResume, fetchMyResume]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] },
    multiple: false,
  });

  const handleDelete = async () => {
    if (!confirm("Delete your resume? This cannot be undone.")) return;
    const res = await deleteResume(myResume.id);
    if (res.success) toast.success("Resume deleted");
    else toast.error(res.error);
  };

  const statusColors = { UPLOADED: "warning", PARSED: "primary", INDEXED: "success", FAILED: "danger" };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">My Resume</h1>
        <p className="text-surface-400 text-sm mt-1">Upload your resume — AI will parse and build your profile automatically</p>
      </div>

      {/* Upload Zone */}
      <div {...getRootProps()} className={cn("border-2 border-dashed rounded-2xl p-10 cursor-pointer transition-all text-center", isDragActive ? "border-emerald-500/60 bg-emerald-500/5" : "border-surface-700 hover:border-surface-600 hover:bg-surface-800/30")}>
        <input {...getInputProps()} />
        <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          {uploading ? <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" /> : <Upload className="w-7 h-7 text-emerald-400" />}
        </div>
        <p className="font-semibold text-white mb-1">{uploading ? "Processing..." : isDragActive ? "Drop your resume here" : "Upload Resume"}</p>
        <p className="text-sm text-surface-400">{uploading ? "AI is parsing your resume..." : "Drag & drop PDF or DOCX, or click to browse"}</p>
        {myResume && <p className="text-xs text-surface-500 mt-2">Uploading a new file will replace your current resume</p>}
      </div>

      {/* Current Resume */}
      {loading ? (
        <Skeleton className="h-24 rounded-2xl" />
      ) : myResume ? (
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="font-medium text-white">{myResume.originalFileName || "Resume"}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant={statusColors[myResume.status] || "gray"}>{myResume.status}</Badge>
                  <span className="text-xs text-surface-500">Uploaded {formatDate(myResume.createdAt)}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {myResume.fileUrl && (
                <a href={myResume.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs px-3 py-1.5">View</a>
              )}
              <Button variant="danger" size="sm" onClick={handleDelete} className="flex items-center gap-1.5">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </Button>
            </div>
          </div>
          {myResume.status === "INDEXED" && (
            <div className="mt-3 flex items-center gap-2 text-emerald-400 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5" /> Resume indexed in vector database — you're discoverable by recruiters
            </div>
          )}
        </Card>
      ) : null}

      {/* AI Profile */}
      {aiProfile && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary-400" />
            <h2 className="text-base font-semibold text-white">Your AI-Generated Profile</h2>
            <Badge variant="primary">Gemini AI</Badge>
          </div>

          {aiProfile.summary && (
            <Card>
              <p className="text-sm text-surface-300 leading-relaxed">{aiProfile.summary}</p>
            </Card>
          )}

          <div className="grid md:grid-cols-3 gap-4">
            {aiProfile.totalExperienceYears > 0 && (
              <Card className="text-center">
                <p className="text-3xl font-extrabold text-white">{aiProfile.totalExperienceYears}</p>
                <p className="text-xs text-surface-400 mt-1">Years Experience</p>
              </Card>
            )}
            {aiProfile.seniorityLevel && (
              <Card className="text-center">
                <Badge variant="success" className="text-sm">{aiProfile.seniorityLevel}</Badge>
                <p className="text-xs text-surface-400 mt-2">Seniority Level</p>
              </Card>
            )}
            {aiProfile.skills?.length > 0 && (
              <Card className="text-center">
                <p className="text-3xl font-extrabold text-white">{aiProfile.skills.length}</p>
                <p className="text-xs text-surface-400 mt-1">Skills Detected</p>
              </Card>
            )}
          </div>

          {aiProfile.skills?.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <Code className="w-4 h-4 text-primary-400" />
                <h3 className="text-sm font-semibold text-white">Skills</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {aiProfile.skills.map(s => <span key={typeof s === "string" ? s : s.name} className="badge-primary">{typeof s === "string" ? s : s.name}</span>)}
              </div>
            </Card>
          )}

          {aiProfile.experience?.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white">Experience</h3>
              </div>
              <div className="space-y-3">
                {aiProfile.experience.slice(0, 3).map((exp, i) => (
                  <div key={i} className="p-3 bg-surface-800 rounded-xl">
                    <p className="font-medium text-white text-sm">{exp.title || exp.role}</p>
                    <p className="text-xs text-primary-400">{exp.company}</p>
                    <p className="text-xs text-surface-500 mt-0.5">{exp.startDate} — {exp.endDate || "Present"}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {aiProfile.education?.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <GraduationCap className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">Education</h3>
              </div>
              <div className="space-y-2">
                {aiProfile.education.map((edu, i) => (
                  <div key={i} className="p-3 bg-surface-800 rounded-xl flex justify-between items-start">
                    <div>
                      <p className="font-medium text-white text-sm">{edu.degree}</p>
                      <p className="text-xs text-surface-400">{edu.institution || edu.school}</p>
                    </div>
                    <span className="text-xs text-surface-500">{edu.year || edu.graduationYear}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {aiProfile.certifications?.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <Award className="w-4 h-4 text-rose-400" />
                <h3 className="text-sm font-semibold text-white">Certifications</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {aiProfile.certifications.map((c, i) => <span key={i} className="badge-warning">{typeof c === "string" ? c : c.name}</span>)}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
