# Deploy Backend to Render

1. Go to https://render.com and sign in with your GitHub account.
2. Create a new **Web Service**.
3. Choose the `HireLattice_resume_ranker` repository.
4. Set the root directory to `backend`.
5. Build Command: `npm install`
6. Start Command: `npm start`
7. Set environment variables:
   - `DATABASE_URL`
   - `QDRANT_URL`
   - `QDRANT_API_KEY`
   - `CLIENT_URL` = `https://<your-frontend-url>`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `GEMINI_API_KEY`, `GROQ_API_KEY`
   - `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` (optional for local dev fallback)
   - `MONGODB_URI` (optional)

If `MONGODB_URI` is not provided, the app will use an in-memory MongoDB server for fallback.
