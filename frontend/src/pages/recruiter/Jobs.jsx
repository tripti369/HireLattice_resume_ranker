import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Briefcase, Search, Pencil, Trash2, ArrowRight, MapPin, Clock } from "lucide-react";
import { useJobStore } from "@/store/jobStore.js";
import { Modal } from "@/components/ui/Card.jsx";
import { Input, Textarea, Select } from "@/components/ui/Input.jsx";
import Button from "@/components/ui/Button.jsx";
import { Card, Skeleton, EmptyState, Badge } from "@/components/ui/Card.jsx";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { formatDate } from "@/lib/utils.js";

function JobForm({ onSubmit, loading, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Job Title *" placeholder="e.g. Senior Backend Engineer" error={errors.title?.message}
        {...register("title", { required: "Title is required" })} />
      <Textarea label="Job Description *" placeholder="Describe the role, responsibilities, requirements..." rows={6}
        error={errors.description?.message} {...register("description", { required: "Description is required" })} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Department" placeholder="Engineering" {...register("department")} />
        <Input label="Location" placeholder="Remote / New York" {...register("location")} />
      </div>
      <Select label="Employment Type" {...register("employmentType")}>
        <option value="">Select type</option>
        <option value="FULL_TIME">Full Time</option>
        <option value="PART_TIME">Part Time</option>
        <option value="CONTRACT">Contract</option>
        <option value="INTERNSHIP">Internship</option>
      </Select>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {defaultValues?.title ? "Update Job" : "Create & Index Job"}
        </Button>
      </div>
    </form>
  );
}

export default function RecruiterJobs() {
  const { jobs, loading, fetchJobs, createJob, updateJob, archiveJob } = useJobStore();
  const [showCreate, setShowCreate] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchJobs(); }, []);

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.department?.toLowerCase().includes(search.toLowerCase()) ||
    j.location?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (data) => {
    setSubmitting(true);
    const res = await createJob(data);
    setSubmitting(false);
    if (res.success) { toast.success("Job created & indexed with AI"); setShowCreate(false); }
    else toast.error(res.error);
  };

  const handleUpdate = async (data) => {
    setSubmitting(true);
    const res = await updateJob(editJob.id, data);
    setSubmitting(false);
    if (res.success) { toast.success("Job updated"); setEditJob(null); }
    else toast.error(res.error);
  };

  const handleArchive = async (id) => {
    if (!confirm("Archive this job?")) return;
    const res = await archiveJob(id);
    if (res.success) toast.success("Job archived");
    else toast.error(res.error);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Jobs</h1>
          <p className="text-surface-400 text-sm mt-1">{jobs.length} total jobs</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Post Job
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
        <input className="input pl-10" placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Briefcase} title="No jobs found" description="Post your first job to start finding candidates"
          action={<Button onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> Post Job</Button>} />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map(job => (
            <div key={job.id} className="card-hover p-5 group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{job.title}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    {job.department && <span className="flex items-center gap-1 text-xs text-surface-500"><Briefcase className="w-3 h-3" />{job.department}</span>}
                    {job.location && <span className="flex items-center gap-1 text-xs text-surface-500"><MapPin className="w-3 h-3" />{job.location}</span>}
                  </div>
                </div>
                <Badge variant={job.status === "ACTIVE" ? "success" : "gray"}>{job.status}</Badge>
              </div>
              <p className="text-sm text-surface-400 line-clamp-2 mb-4">{job.description}</p>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs text-surface-500">
                  <Clock className="w-3 h-3" />{formatDate(job.createdAt)}
                </span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setEditJob(job)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-700 text-surface-500 hover:text-white transition-all">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleArchive(job.id)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/10 text-surface-500 hover:text-red-400 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <Link to={`/recruiter/jobs/${job.id}`} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-primary-500/10 text-surface-500 hover:text-primary-400 transition-all">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Post New Job" size="lg">
        <JobForm onSubmit={handleCreate} loading={submitting} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editJob} onClose={() => setEditJob(null)} title="Edit Job" size="lg">
        {editJob && <JobForm onSubmit={handleUpdate} loading={submitting} defaultValues={editJob} />}
      </Modal>
    </div>
  );
}
