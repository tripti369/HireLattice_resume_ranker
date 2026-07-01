import { Routes, Route, Navigate } from "react-router-dom";
import { useUser } from "@/lib/clerk.jsx";
import LandingPage from "@/pages/LandingPage.jsx";
import SignInPage from "@/pages/SignInPage.jsx";
import SignUpPage from "@/pages/SignUpPage.jsx";
import RecruiterDashboard from "@/pages/recruiter/Dashboard.jsx";
import RecruiterJobs from "@/pages/recruiter/Jobs.jsx";
import RecruiterJobDetail from "@/pages/recruiter/JobDetail.jsx";
import RecruiterUpload from "@/pages/recruiter/Upload.jsx";
import RecruiterSearch from "@/pages/recruiter/Search.jsx";
import RecruiterRanking from "@/pages/recruiter/Ranking.jsx";
import RecruiterCandidateView from "@/pages/recruiter/CandidateView.jsx";
import CandidateDashboard from "@/pages/candidate/Dashboard.jsx";
import CandidateProfile from "@/pages/candidate/Profile.jsx";
import CandidateResume from "@/pages/candidate/Resume.jsx";
import CandidateApplications from "@/pages/candidate/Applications.jsx";
import RecruiterLayout from "@/components/layout/RecruiterLayout.jsx";
import CandidateLayout from "@/components/layout/CandidateLayout.jsx";
import ProtectedRoute from "@/components/layout/ProtectedRoute.jsx";
import NotFound from "@/pages/NotFound.jsx";

export default function App() {
  const { isLoaded, isSignedIn, user } = useUser();

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center animate-pulse">
            <span className="text-white font-bold text-xl">H</span>
          </div>
          <p className="text-surface-400 text-sm">Loading HireLattice...</p>
        </div>
      </div>
    );
  }

  const role = user?.publicMetadata?.role || "candidate";

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/sign-up" element={<SignUpPage />} />

      {/* Recruiter */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute isSignedIn={isSignedIn} role={role} requiredRole="recruiter">
            <RecruiterLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/recruiter/dashboard" replace />} />
        <Route path="dashboard" element={<RecruiterDashboard />} />
        <Route path="jobs" element={<RecruiterJobs />} />
        <Route path="jobs/:id" element={<RecruiterJobDetail />} />
        <Route path="upload" element={<RecruiterUpload />} />
        <Route path="search" element={<RecruiterSearch />} />
        <Route path="ranking" element={<RecruiterRanking />} />
        <Route path="candidates/:id" element={<RecruiterCandidateView />} />
      </Route>

      {/* Candidate */}
      <Route
        path="/candidate"
        element={
          <ProtectedRoute isSignedIn={isSignedIn} role={role} requiredRole="candidate">
            <CandidateLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/candidate/dashboard" replace />} />
        <Route path="dashboard" element={<CandidateDashboard />} />
        <Route path="profile" element={<CandidateProfile />} />
        <Route path="resume" element={<CandidateResume />} />
        <Route path="applications" element={<CandidateApplications />} />
      </Route>

      {/* Auto-redirect after sign-in */}
      <Route
        path="/dashboard"
        element={
          isSignedIn ? (
            role === "recruiter" ? (
              <Navigate to="/recruiter/dashboard" replace />
            ) : (
              <Navigate to="/candidate/dashboard" replace />
            )
          ) : (
            <Navigate to="/sign-in" replace />
          )
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
