const PROMPT_CONFIG = {
  MAX_RESUME_CHARS: 8000, // ~2000 tokens
  MAX_JD_CHARS: 3000, // ~750 tokens
  GEMINI_MODEL: "gemini-1.5-flash",
  GROQ_MODEL: "llama3-8b-8192",
  EMBEDDING_MODEL: "text-embedding-004",
  MAX_RESPONSE_TOKENS: 1500,
};

export default PROMPT_CONFIG;
