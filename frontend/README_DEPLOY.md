# Deploy Frontend to Vercel

1. Go to https://vercel.com and sign in with your GitHub account.
2. Click **New Project** and import the `HireLattice_resume_ranker` repository.
3. Set the root directory to `frontend`.
4. Set the Framework Preset to **Vite**.
5. Add Environment Variables if needed:
   - `VITE_API_URL` = `https://<your-backend-url>/api`
   - `VITE_CLERK_PUBLISHABLE_KEY` = (optional)
6. Deploy.

Vercel will build using:
- `npm install`
- `npm run build`

The app will be served as a static Vite site.
