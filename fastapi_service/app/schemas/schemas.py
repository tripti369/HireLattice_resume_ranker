from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class ResumeParseRequest(BaseModel):
    text: str = Field(..., description="Raw extracted resume text")
    candidate_id: str
    resume_id: str

class ParsedSkill(BaseModel):
    name: str
    level: Optional[str] = None
    years: Optional[float] = None

class ParsedExperience(BaseModel):
    title: Optional[str] = None
    role: Optional[str] = None
    company: Optional[str] = None
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    description: Optional[str] = None

class ParsedEducation(BaseModel):
    degree: Optional[str] = None
    institution: Optional[str] = None
    field: Optional[str] = None
    year: Optional[str] = None

class ResumeParseResponse(BaseModel):
    candidate_id: str
    resume_id: str
    skills: List[Any] = []
    experience: List[ParsedExperience] = []
    education: List[ParsedEducation] = []
    certifications: List[Any] = []
    projects: List[Any] = []
    languages: List[str] = []
    summary: Optional[str] = None
    totalExperienceYears: float = 0.0
    seniorityLevel: Optional[str] = None
    topSkills: List[str] = []
    contactInfo: Dict[str, Any] = {}

class EmbeddingRequest(BaseModel):
    text: str
    entity_id: str
    entity_type: str  # "candidate" | "job"
    metadata: Dict[str, Any] = {}

class EmbeddingResponse(BaseModel):
    entity_id: str
    point_id: str
    vector_size: int
    collection: str

class RankingRequest(BaseModel):
    job_id: str
    job_embedding: List[float]
    top_k: int = 20
    filters: Dict[str, Any] = {}

class RankingResult(BaseModel):
    candidate_id: str
    score: float
    payload: Dict[str, Any] = {}

class RankingResponse(BaseModel):
    job_id: str
    count: int
    results: List[RankingResult]

class ExplanationRequest(BaseModel):
    candidate_id: str
    job_id: str
    candidate_profile: Dict[str, Any]
    job_profile: Dict[str, Any]
    scores: Dict[str, float]

class ExplanationResponse(BaseModel):
    candidate_id: str
    job_id: str
    whySelected: Optional[str] = None
    strengths: List[str] = []
    weaknesses: List[str] = []
    missingSkills: List[str] = []
    recommendationSummary: Optional[str] = None
