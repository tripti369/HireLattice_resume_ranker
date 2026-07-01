import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Search, Zap, SlidersHorizontal, User, MapPin, Briefcase, Star } from "lucide-react";
import { useSearchStore } from "@/store/searchStore.js";
import { useJobStore } from "@/store/jobStore.js";
import { Card, Skeleton, EmptyState, ScoreBar } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import { Select } from "@/components/ui/Input.jsx";
import { formatScore, getScoreColor, getInitials } from "@/lib/utils.js";
import toast from "react-hot-toast";

export default function RecruiterSearch() {
  const [searchParams] = useSearchParams();
  const { results, searching, search } = useSearchStore();
  const { jobs, fetchJobs } = useJobStore();
  const [jobId, setJobId] = useState(searchParams.get("jobId") || "");
  const [topK, setTopK] = useState(10);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({});

  useEffect(() => { fetchJobs(); }, []);

  const handleSearch = async () => {
    if (!jobId) { toast.error("Please select a job first"); return; }
    toast.loading("Running semantic search...", { id: "search" });
    const res = await search({ jobId, topK, filters });
    toast.dismiss("search");
    if (res) toast.success(`Found ${res.count} candidates`);
    else toast.error("Search failed");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Semantic Search</h1>
        <p className="text-surface-400 text-sm mt-1">AI-powered vector search — finds candidates by meaning, not just keywords</p>
      </div>

      {/* Search Panel */}
      <Card>
        <div className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Select label="Select Job *" value={jobId} onChange={e => setJobId(e.target.value)}>
                <option value="">Choose a job to search for...</option>
                {jobs.map(j => <option key={j.id} value={j.id}>{j.title} — {j.department || "General"}</option>)}
              </Select>
            </div>
            <Select label="Top Results" value={topK} onChange={e => setTopK(Number(e.target.value))}>
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={20}>Top 20</option>
              <option value={50}>Top 50</option>
            </Select>
          </div>

          {/* Filters toggle */}
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 text-sm text-surface-400 hover:text-white transition-colors">
            <SlidersHorizontal className="w-4 h-4" />
            {showFilters ? "Hide" : "Show"} Filters
          </button>

          {showFilters && (
            <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-surface-800">
              <Select label="Min Experience" value={filters.minExperience || ""} onChange={e => setFilters(f => ({ ...f, minExperience: e.target.value }))}>
                <option value="">Any</option>
                <option value="1">1+ years</option>
                <option value="3">3+ years</option>
                <option value="5">5+ years</option>
                <option value="8">8+ years</option>
              </Select>
              <Select label="Availability" value={filters.availability || ""} onChange={e => setFilters(f => ({ ...f, availability: e.target.value }))}>
                <option value="">Any</option>
                <option value="immediate">Immediate</option>
                <option value="2_weeks">2 Weeks</option>
                <option value="1_month">1 Month</option>
              </Select>
              <Select label="Notice Period" value={filters.noticePeriod || ""} onChange={e => setFilters(f => ({ ...f, noticePeriod: e.target.value }))}>
                <option value="">Any</option>
                <option value="15">15 days</option>
                <option value="30">30 days</option>
                <option value="60">60 days</option>
                <option value="90">90 days</option>
              </Select>
            </div>
          )}

          <div className="flex justify-end">
            <Button onClick={handleSearch} loading={searching} className="flex items-center gap-2">
              <Zap className="w-4 h-4" /> Run Semantic Search
            </Button>
          </div>
        </div>
      </Card>

      {/* Results */}
      {searching ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : results.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-surface-400">{results.length} candidates found</p>
          {results.map((c, i) => (
            <Link key={c.candidateId || i} to={`/recruiter/candidates/${c.candidateId}`} className="card-hover p-5 flex items-center gap-4 group block">
              <div className="w-11 h-11 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {getInitials(c.firstName || c.name?.split(" ")[0], c.lastName || c.name?.split(" ")[1])}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-semibold text-white">{c.name || `${c.firstName} ${c.lastName}`}</p>
                  {i < 3 && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                </div>
                <div className="flex items-center gap-3">
                  {c.location && <span className="flex items-center gap-1 text-xs text-surface-500"><MapPin className="w-3 h-3" />{c.location}</span>}
                  {c.seniorityLevel && <span className="flex items-center gap-1 text-xs text-surface-500"><Briefcase className="w-3 h-3" />{c.seniorityLevel}</span>}
                  {c.topSkills?.slice(0, 3).map(s => <span key={s} className="badge-primary text-xs">{s}</span>)}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className={`text-lg font-bold ${getScoreColor(c.score || c.overallScore)}`}>
                  {formatScore(c.score || c.overallScore)}
                </p>
                <p className="text-xs text-surface-500">match score</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState icon={Search} title="No results yet" description="Select a job and run semantic search to find matching candidates" />
      )}
    </div>
  );
}
