import google.generativeai as genai
import groq
import json
import re
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

genai.configure(api_key=settings.GEMINI_API_KEY)
groq_client = groq.Groq(api_key=settings.GROQ_API_KEY)

RESUME_PARSE_PROMPT = """
You are an expert resume parser. Extract structured information from this resume text.
Return ONLY valid JSON with this exact structure:
{
  "skills": [{"name": "Python", "level": "expert", "years": 5}],
  "experience": [{"title": "Software Engineer", "company": "Google", "startDate": "2020-01", "endDate": "2023-06", "description": "..."}],
  "education": [{"degree": "B.Tech Computer Science", "institution": "IIT Delhi", "field": "CS", "year": "2019"}],
  "certifications": ["AWS Solutions Architect"],
  "projects": [{"name": "Project X", "description": "...", "technologies": ["Python", "FastAPI"]}],
  "languages": ["English", "Hindi"],
  "summary": "Senior engineer with 5 years...",
  "totalExperienceYears": 5.0,
  "seniorityLevel": "Senior",
  "topSkills": ["Python", "FastAPI", "ML"],
  "contactInfo": {"email": "x@y.com", "phone": "+1234", "linkedin": "..."}
}

Resume Text:
"""

EXPLANATION_PROMPT = """
You are an expert HR AI. Generate an explanation for why a candidate ranked for a job.
Return ONLY valid JSON:
{
  "whySelected": "Strong match because...",
  "strengths": ["5+ years Python", "Led ML teams"],
  "weaknesses": ["No cloud experience", "Missing Kubernetes"],
  "missingSkills": ["Kubernetes", "Terraform"],
  "recommendationSummary": "Highly recommended for..."
}

Candidate Profile: {candidate}
Job Profile: {job}
Scores: {scores}
"""

async def parse_resume_with_gemini(text: str) -> dict:
    prompt = RESUME_PARSE_PROMPT + text[:8000]
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        raw = response.text.strip()
        json_match = re.search(r'\{.*\}', raw, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return json.loads(raw)
    except Exception as e:
        logger.warning(f"Gemini failed: {e}, falling back to Groq")
        return await parse_resume_with_groq(text)

async def parse_resume_with_groq(text: str) -> dict:
    prompt = RESUME_PARSE_PROMPT + text[:6000]
    try:
        response = groq_client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2000,
            temperature=0.1,
        )
        raw = response.choices[0].message.content.strip()
        json_match = re.search(r'\{.*\}', raw, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return json.loads(raw)
    except Exception as e:
        logger.error(f"Groq also failed: {e}")
        return {}

async def generate_explanation(candidate_profile: dict, job_profile: dict, scores: dict) -> dict:
    prompt = EXPLANATION_PROMPT.format(
        candidate=json.dumps(candidate_profile, indent=2)[:3000],
        job=json.dumps(job_profile, indent=2)[:2000],
        scores=json.dumps(scores),
    )
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        raw = response.text.strip()
        json_match = re.search(r'\{.*\}', raw, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return json.loads(raw)
    except Exception as e:
        logger.warning(f"Gemini explanation failed: {e}")
        try:
            response = groq_client.chat.completions.create(
                model="llama3-8b-8192",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=1000,
            )
            raw = response.choices[0].message.content.strip()
            json_match = re.search(r'\{.*\}', raw, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
        except:
            pass
        return {"whySelected": "Strong candidate match", "strengths": [], "weaknesses": [], "missingSkills": [], "recommendationSummary": ""}
