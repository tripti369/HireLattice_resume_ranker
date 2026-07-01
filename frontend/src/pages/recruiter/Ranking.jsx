import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { BarChart3, Zap, Trophy, ChevronDown, ChevronUp, Info, Loader2, RefreshCw } from "lucide-react";
import { useRankingStore } from "@/store/rankingStore.js";
import { useJobStore } from "@/store/jobStore.js";
import { Card, Skeleton, EmptyState, ScoreBar, Badge } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import { Select } from "@/components/ui/Input.jsx";
import { Modal } from "@/components/ui/Card.jsx";
import { formatScore, getScoreColor, getInitials, cn } from "@/lib/utils.js";
import toast from "react-hot-toast";

function RankingCard({ candidate, rank, onExplain }) {
  const [expanded, setExpanded] = useState(false);
  const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
  const score = candidate.overallScore || candidate.scores?.overallScore || 0;

  return (
    <div className="card border border-surface-800 hover:border-surface-700 transition-all">
      <div className="p-5">
        <div className="flex items-center gap-4">
          {/* Rank */}
          <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center">
            {rank <= 3 ? (
              <span className="text-2xl">{medals[rank]}</span>
            ) : (
              <div className="w-10 h-10 bg-surface-800 rounded-xl flex items-center justify-center">
                <span className="text-sm font-bold text-surface-400">#{rank}</span>
              </div>
            )}
          </div>

          {/* Avatar */}
          <div className="w-11 h-11 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {getInitials(candidate.name?.split(" ")[0], candidate.name?.split(" ")[1])}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <Link to={`/recruiter/candidates/${candidate.candidateId}`} className="font-semibold text-white hover:text-primary-300 transition-colors">
              {candidate.name}
            </Link>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-surface-500">{candidate.email}</span>
              {candidate.seniorityLevel && <Badge variant="gray">{candidate.seniorityLevel}</Badge>}
              {candidate.totalExperienceYears > 0 && <span className="text-xs text-surface-500">{candidate.totalExperienceYears}y exp</span>}
            </div>
          </div>

          {/* Score */}
          <div className="text-right flex-shrink-0">
            <p className={`text-2xl font-extrabold ${getScoreColor(score)}`}>{Math.round(score * 100)}</p>
            <p className="text-xs text-surface-500">/ 100</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => onExplain(candidate)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary-500/10 hover:bg-primary-500/20 text-primary-400 rounded-lg transition-all border border-primary-500/20">
              <Zap className="w-3 h-3" /> Explain
            </button>
            <button onClick={() => setExpanded(!expanded)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-surface-800 hover:bg-surface-700 text-surface-400 hover:text-white transition-all">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Score breakdown */}
        {expanded && candidate.scores && (
          <div className="mt-4 pt-4 border-t border-surface-800 grid md:grid-cols-2 gap-3">
            {[
              { label: "Semantic Match", key: "semanticScore", weight: "35%" },
              { label: "Skills Match", key: "skillsScore", weight: "25%" },
              { label: "Experience", key: "experienceScore", weight: "15%" },
              { label: "Behavioral", key: "behaviorScore", weight: "10%" },
              { label: "Education", key: "educationScore", weight: "5%" },
              { label: "Projects", key: "projectsScore", weight: "5%" },
              { label: "Resume Quality", key: "resumeQuality", weight: "5%" },
            ].map(({ label, key, weight }) => (
              <div key={key} className="flex items-center gap-3">
                <div className="flex-1">
                  <ScoreBar label={`${label} (${weight})`} score={candidate.scores[key] || 0} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Top skills */}
        {candidate.topSkills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {candidate.topSkills.slice(0, 6).map(s => <span key={s} className="badge-primary text-xs">{s}</span>)}
          </div>
        )}

        {/* Explanation */}
        {candidate.explanation && (
          <div className="mt-4 pt-4 border-t border-surface-800 space-y-2">
            {candidate.explanation.whySelected && (
              <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                <p className="text-xs font-medium text-emerald-400 mb-1">Why Selected</p>
                <p className="text-xs text-surface-300">{candidate.explanation.whySelected}</p>
              </div>
            )}
            {candidate.explanation.strengths?.length > 0 && (
              <div className="p-3 bg-primary-500/5 border border-primary-500/20 rounded-xl">
                <p className="text-xs font-medium text-primary-400 mb-1">Strengths</p>
                <ul className="space-y-0.5">
                  {candidate.explanation.strengths.map((s, i) => <li key={i} className="text-xs text-surface-300">• {s}</li>)}
                </ul>
              </div>
            )}
            {candidate.explanation.missingSkills?.length > 0 && (
              <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                <p className="text-xs font-medium text-amber-400 mb-1">Missing Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {candidate.explanation.missingSkills.map(s => <span key={s} className="badge-warning text-xs">{s}</span>)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function RecruiterRanking() {
  const [searchParams] = useSearchParams();
  const { rankings, generating, fetchRankings, generateRanking, explainCandidate } = useRankingStore();
  const { jobs, fetchJobs } = useJobStore();
  const [jobId, setJobId] = useState(searchParams.get("jobId") || "");
  const [topK, setTopK] = useState(20);
  const [withExplanation, setWithExplanation] = useState(false);
  const [explainTarget, setExplainTarget] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [explaining, setExplaining] = useState(false);

  useEffect(() => { fetchJobs(); }, []);
  useEffect(() => { if (jobId) fetchRankings(jobId); }, [jobId]);

  const handleGenerate = async () => {
    if (!jobId) { toast.error("Please select a job"); return; }
    toast.loading("Running AI hybrid ranking...", { id: "rank" });
    const res = await generateRanking({ jobId, topK, withExplanation });
    toast.dismiss("rank");
    if (res.success) toast.success(`${res.data.count} candidates ranked`);
    else toast.error(res.error);
  };

  const handleExplain = async (candidate) => {
    setExplainTarget(candidate);
    setExplaining(true);
    const data = await explainCandidate({ candidateId: candidate.candidateId, jobId });
    setExplanation(data);
    setExplaining(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">AI Rankings</h1>
        <p className="text-surface-400 text-sm mt-1">Hybrid scoring: Semantic + Skills + Experience + Behavioral + Education + Projects + Quality</p>
      </div>

      {/* Config */}
      <Card>
        <div className="grid md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <Select label="Select Job *" value={jobId} onChange={e => setJobId(e.target.value)}>
              <option value="">Choose a job...</option>
              {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
            </Select>
          </div>
          <Select label="Top K" value={topK} onChange={e => setTopK(Number(e.target.value))}>
            <option value={10}>Top 10</option>
            <option value={20}>Top 20</option>
            <option value={50}>Top 50</option>
          </Select>
          <Button onClick={handleGenerate} loading={generating} className="flex items-center gap-2">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart3 className="w-4 h-4" />}
            Generate Ranking
          </Button>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input type="checkbox" id="explain" checked={withExplanation} onChange={e => setWithExplanation(e.target.checked)} className="w-4 h-4 accent-primary-500" />
          <label htmlFor="explain" className="text-sm text-surface-400 cursor-pointer">Include AI explanations (slower, richer output)</label>
        </div>
      </Card>

      {/* Rankings */}
      {generating ? (
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-4 bg-primary-500/10 border border-primary-500/20 rounded-xl">
            <Loader2 className="w-4 h-4 text-primary-400 animate-spin" />
            <p className="text-sm text-primary-300">Running semantic retrieval → hybrid scoring → ranking...</p>
          </div>
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : rankings.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-surface-400">{rankings.length} candidates ranked</p>
            <button onClick={handleGenerate} className="flex items-center gap-1.5 text-xs text-surface-400 hover:text-white transition-colors">
              <RefreshCw className="w-3.5 h-3.5" /> Re-rank
            </button>
          </div>
          {rankings.map((c, i) => (
            <RankingCard key={c.candidateId} candidate={c} rank={i + 1} onExplain={handleExplain} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Trophy} title="No rankings yet" description="Select a job and click Generate Ranking to run the AI pipeline" />
      )}

      {/* Explain Modal */}
      <Modal open={!!explainTarget} onClose={() => { setExplainTarget(null); setExplanation(null); }} title={`AI Explanation — ${explainTarget?.name}`} size="lg">
        {explaining ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
              <p className="text-surface-400 text-sm">Generating AI explanation...</p>
            </div>
          </div>
        ) : explanation ? (
          <div className="space-y-4">
            {explanation.whySelected && (
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                <p className="text-sm font-semibold text-emerald-400 mb-2">Why Selected</p>
                <p className="text-sm text-surface-300">{explanation.whySelected}</p>
              </div>
            )}
            {explanation.strengths?.length > 0 && (
              <div className="p-4 bg-primary-500/5 border border-primary-500/20 rounded-xl">
                <p className="text-sm font-semibold text-primary-400 mb-2">Strengths</p>
                <ul className="space-y-1">{explanation.strengths.map((s, i) => <li key={i} className="text-sm text-surface-300 flex items-start gap-2"><span className="text-primary-500 mt-0.5">•</span>{s}</li>)}</ul>
              </div>
            )}
            {explanation.weaknesses?.length > 0 && (
              <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl">
                <p className="text-sm font-semibold text-rose-400 mb-2">Weaknesses</p>
                <ul className="space-y-1">{explanation.weaknesses.map((s, i) => <li key={i} className="text-sm text-surface-300 flex items-start gap-2"><span className="text-rose-500 mt-0.5">•</span>{s}</li>)}</ul>
              </div>
            )}
            {explanation.missingSkills?.length > 0 && (
              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                <p className="text-sm font-semibold text-amber-400 mb-2">Missing Skills</p>
                <div className="flex flex-wrap gap-2">{explanation.missingSkills.map(s => <span key={s} className="badge-warning">{s}</span>)}</div>
              </div>
            )}
            {explanation.recommendationSummary && (
              <div className="p-4 bg-surface-800 rounded-xl">
                <p className="text-sm font-semibold text-surface-300 mb-2">Recommendation Summary</p>
                <p className="text-sm text-surface-400">{explanation.recommendationSummary}</p>
              </div>
            )}
          </div>
        ) : <p className="text-surface-400 text-sm">No explanation available</p>}
      </Modal>
    </div>
  );
}
