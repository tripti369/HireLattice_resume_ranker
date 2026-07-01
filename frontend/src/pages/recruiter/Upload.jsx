import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Archive, CheckCircle2, XCircle, Loader2, Zap } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore.js";
import { Card } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import { cn } from "@/lib/utils.js";
import toast from "react-hot-toast";

function DropZone({ onDrop, accept, label, icon: Icon, description, color = "primary" }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept, multiple: accept[".zip"] ? false : true });
  const colors = {
    primary: { border: "border-primary-500/40", bg: "bg-primary-500/5", text: "text-primary-400", icon: "bg-primary-500/10" },
    emerald: { border: "border-emerald-500/40", bg: "bg-emerald-500/5", text: "text-emerald-400", icon: "bg-emerald-500/10" },
    amber: { border: "border-amber-500/40", bg: "bg-amber-500/5", text: "text-amber-400", icon: "bg-amber-500/10" },
  };
  const c = colors[color];
  return (
    <div {...getRootProps()} className={cn("border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all duration-200 text-center", isDragActive ? `${c.border} ${c.bg}` : "border-surface-700 hover:border-surface-600 hover:bg-surface-800/30")}>
      <input {...getInputProps()} />
      <div className={`w-14 h-14 ${c.icon} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
        <Icon className={`w-7 h-7 ${c.text}`} />
      </div>
      <p className="font-semibold text-white mb-1">{label}</p>
      <p className="text-sm text-surface-400">{isDragActive ? "Drop files here..." : description}</p>
    </div>
  );
}

function BulkResultsTable({ results }) {
  if (!results) return null;
  return (
    <Card>
      <h3 className="text-base font-semibold text-white mb-3">Upload Results</h3>
      <div className="flex gap-4 mb-4">
        <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /><span className="text-sm text-emerald-400">{results.passed} passed</span></div>
        <div className="flex items-center gap-2"><XCircle className="w-4 h-4 text-red-400" /><span className="text-sm text-red-400">{results.failed} failed</span></div>
      </div>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {results.results?.map((r, i) => (
          <div key={i} className={cn("flex items-center justify-between p-3 rounded-xl", r.success ? "bg-emerald-500/5 border border-emerald-500/20" : "bg-red-500/5 border border-red-500/20")}>
            <div className="flex items-center gap-2">
              {r.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-red-400" />}
              <span className="text-sm text-surface-200">{r.fileName || r.file || `File ${i + 1}`}</span>
            </div>
            {!r.success && <span className="text-xs text-red-400">{r.reason}</span>}
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function RecruiterUpload() {
  const { uploading, bulkResults, uploadBulk, uploadZip } = useResumeStore();
  const [activeTab, setActiveTab] = useState("bulk");

  const onDropBulk = useCallback(async (files) => {
    if (!files.length) return;
    toast.loading(`Processing ${files.length} resume(s)...`, { id: "upload" });
    const res = await uploadBulk(files);
    toast.dismiss("upload");
    if (res.success) toast.success(`${res.data.passed}/${res.data.total} resumes processed`);
    else toast.error(res.error);
  }, [uploadBulk]);

  const onDropZip = useCallback(async ([file]) => {
    if (!file) return;
    toast.loading("Extracting & processing ZIP...", { id: "zip" });
    const res = await uploadZip(file);
    toast.dismiss("zip");
    if (res.success) toast.success("ZIP processed successfully");
    else toast.error(res.error);
  }, [uploadZip]);

  const tabs = ["bulk", "zip"];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Upload Resumes</h1>
        <p className="text-surface-400 text-sm mt-1">Upload resumes — AI will parse, embed and index every candidate automatically</p>
      </div>

      {/* AI Pipeline Info */}
      <Card className="border border-primary-500/20 bg-primary-950/20">
        <div className="flex items-start gap-3">
          <Zap className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white mb-1">AI Processing Pipeline</p>
            <p className="text-xs text-surface-400">Every uploaded resume goes through: Extraction → Cleaning → Normalization → Duplicate Detection → Gemini Parsing → Embedding Generation → Qdrant Indexing</p>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2 bg-surface-800 p-1 rounded-xl w-fit">
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} className={cn("px-4 py-2 text-sm font-medium rounded-lg transition-all capitalize", activeTab === t ? "bg-surface-700 text-white" : "text-surface-400 hover:text-white")}>
            {t === "bulk" ? "Multiple Files" : "ZIP Archive"}
          </button>
        ))}
      </div>

      {/* Upload zones */}
      {activeTab === "bulk" && (
        <div className="space-y-4">
          <DropZone
            onDrop={onDropBulk}
            accept={{ "application/pdf": [".pdf"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] }}
            label="Drop resumes here"
            icon={uploading ? Loader2 : FileText}
            description="Drag & drop multiple PDF or DOCX files, or click to browse"
            color="primary"
          />
          {uploading && (
            <div className="flex items-center gap-3 p-4 bg-primary-500/10 border border-primary-500/20 rounded-xl">
              <Loader2 className="w-4 h-4 text-primary-400 animate-spin" />
              <p className="text-sm text-primary-300">Processing resumes with AI pipeline...</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "zip" && (
        <div className="space-y-4">
          <DropZone
            onDrop={onDropZip}
            accept={{ "application/zip": [".zip"], "application/x-zip-compressed": [".zip"] }}
            label="Drop ZIP archive here"
            icon={Archive}
            description="Upload a ZIP containing multiple PDF/DOCX resumes"
            color="amber"
          />
          {uploading && (
            <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
              <p className="text-sm text-amber-300">Extracting ZIP and processing resumes...</p>
            </div>
          )}
        </div>
      )}

      {/* Results */}
      <BulkResultsTable results={bulkResults} />
    </div>
  );
}
