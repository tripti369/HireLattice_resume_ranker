import math
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

WEIGHTS = {
    "semantic": 0.35,
    "skills": 0.25,
    "experience": 0.15,
    "behavioral": 0.10,
    "education": 0.05,
    "projects": 0.05,
    "resumeQuality": 0.05,
}

def score_skills(candidate_skills: List[str], required_skills: List[str], preferred_skills: List[str]) -> float:
    if not required_skills:
        return 0.5
    candidate_lower = [s.lower() for s in candidate_skills]
    required_lower = [s.lower() for s in required_skills]
    preferred_lower = [s.lower() for s in (preferred_skills or [])]

    req_matched = sum(1 for s in required_lower if any(s in c or c in s for c in candidate_lower))
    req_score = req_matched / len(required_lower) if required_lower else 0

    pref_matched = sum(1 for s in preferred_lower if any(s in c or c in s for c in candidate_lower)) if preferred_lower else 0
    pref_score = pref_matched / len(preferred_lower) if preferred_lower else 0

    return min(1.0, req_score * 0.7 + pref_score * 0.3)

def score_experience(candidate_years: float, required_years: float) -> float:
    if not required_years or required_years <= 0:
        return 0.6
    if candidate_years >= required_years:
        return min(1.0, 0.8 + (candidate_years - required_years) * 0.02)
    ratio = candidate_years / required_years
    return max(0.0, ratio * 0.8)

def score_education(candidate_edu: List[Dict], required_level: str) -> float:
    if not candidate_edu:
        return 0.3
    degree_scores = {"phd": 1.0, "masters": 0.85, "bachelor": 0.7, "associate": 0.5, "diploma": 0.4}
    max_score = 0.3
    for edu in candidate_edu:
        degree = (edu.get("degree") or "").lower()
        for key, score in degree_scores.items():
            if key in degree:
                max_score = max(max_score, score)
    return max_score

def score_resume_quality(profile: Dict) -> float:
    score = 0.0
    if profile.get("skills"): score += 0.2
    if profile.get("experience"): score += 0.25
    if profile.get("education"): score += 0.15
    if profile.get("certifications"): score += 0.15
    if profile.get("projects"): score += 0.15
    if profile.get("summary"): score += 0.1
    return min(1.0, score)

def score_behavioral(metadata: Dict) -> float:
    score = 0.5
    if metadata.get("openToWork"): score += 0.1
    if metadata.get("profileComplete"): score += 0.1
    notice = metadata.get("noticePeriod", 90)
    if notice <= 15: score += 0.2
    elif notice <= 30: score += 0.15
    elif notice <= 60: score += 0.1
    return min(1.0, score)

def hybrid_rank(
    semantic_results: List[Dict],
    candidate_profiles: Dict[str, Dict],
    job_profile: Dict,
) -> List[Dict]:
    ranked = []

    required_skills = job_profile.get("requiredSkills", [])
    preferred_skills = job_profile.get("preferredSkills", [])
    required_years = float(job_profile.get("experienceRequired", "0").split("+")[0].strip() if isinstance(job_profile.get("experienceRequired"), str) else job_profile.get("experienceRequired", 0) or 0)

    for item in semantic_results:
        cid = item["candidate_id"]
        semantic_score = item["score"]
        profile = candidate_profiles.get(cid, item.get("payload", {}))

        candidate_skills = [s if isinstance(s, str) else s.get("name", "") for s in profile.get("skills", profile.get("topSkills", []))]
        candidate_years = float(profile.get("totalExperienceYears", 0) or 0)
        candidate_edu = profile.get("education", [])

        skills_score = score_skills(candidate_skills, required_skills, preferred_skills)
        experience_score = score_experience(candidate_years, required_years)
        education_score = score_education(candidate_edu, None)
        resume_quality = score_resume_quality(profile)
        behavioral_score = score_behavioral(profile)
        projects_score = min(1.0, len(profile.get("projects", [])) * 0.2)

        overall = (
            WEIGHTS["semantic"] * semantic_score +
            WEIGHTS["skills"] * skills_score +
            WEIGHTS["experience"] * experience_score +
            WEIGHTS["behavioral"] * behavioral_score +
            WEIGHTS["education"] * education_score +
            WEIGHTS["projects"] * projects_score +
            WEIGHTS["resumeQuality"] * resume_quality
        )

        ranked.append({
            "candidateId": cid,
            "overallScore": round(overall, 4),
            "scores": {
                "semanticScore": round(semantic_score, 4),
                "skillsScore": round(skills_score, 4),
                "experienceScore": round(experience_score, 4),
                "educationScore": round(education_score, 4),
                "behaviorScore": round(behavioral_score, 4),
                "projectsScore": round(projects_score, 4),
                "resumeQuality": round(resume_quality, 4),
            },
            "profile": profile,
        })

    ranked.sort(key=lambda x: x["overallScore"], reverse=True)
    return ranked
