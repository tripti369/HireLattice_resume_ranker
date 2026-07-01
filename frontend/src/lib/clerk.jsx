import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ClerkProvider as RealClerkProvider,
  SignIn as RealSignIn,
  SignUp as RealSignUp,
  useClerk as useRealClerk,
  useUser as useRealUser,
} from "@clerk/clerk-react";
import { authAPI } from "@/lib/services.js";

const clerkEnabled = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const AuthContext = createContext(null);

function syncDevAuth(user) {
  if (typeof window === "undefined") return;
  if (user) {
    const auth = { userId: user.id, role: user.role };
    window.HIRELATTICE_DEV_AUTH = auth;
    window.localStorage.setItem("hirelattice-dev-auth", JSON.stringify(user));
  } else {
    window.HIRELATTICE_DEV_AUTH = null;
    window.localStorage.removeItem("hirelattice-dev-auth");
  }
}

export function ClerkProvider({ publishableKey, afterSignOutUrl, children }) {
  if (clerkEnabled) {
    return (
      <RealClerkProvider publishableKey={publishableKey} afterSignOutUrl={afterSignOutUrl}>
        {children}
      </RealClerkProvider>
    );
  }

  return <MockClerkProvider>{children}</MockClerkProvider>;
}

function MockClerkProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(window.localStorage.getItem("hirelattice-dev-auth") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    syncDevAuth(user);
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      signIn: (payload) => {
        setUser(payload);
        syncDevAuth(payload);
      },
      signOut: (callback) => {
        setUser(null);
        syncDevAuth(null);
        if (typeof callback === "function") callback();
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useUser() {
  if (clerkEnabled) return useRealUser();
  const auth = useContext(AuthContext);
  return {
    isLoaded: true,
    isSignedIn: Boolean(auth?.user),
    user: auth?.user || null,
  };
}

export function useClerk() {
  if (clerkEnabled) return useRealClerk();
  const auth = useContext(AuthContext);
  return { signOut: auth?.signOut || (() => {}) };
}

export function SignIn({ appearance, redirectUrl = "/dashboard", signUpUrl = "/sign-up" }) {
  if (clerkEnabled) {
    return <RealSignIn appearance={appearance} redirectUrl={redirectUrl} signUpUrl={signUpUrl} />;
  }

  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError("Email is required");
      return;
    }

    const stored = window.localStorage.getItem("hirelattice-dev-auth");
    const storedUser = stored ? JSON.parse(stored) : null;
    if (!storedUser || storedUser.emailAddresses?.[0]?.emailAddress?.toLowerCase() !== trimmed) {
      setError("No account found for this email. Please sign up first.");
      return;
    }

    auth.signIn(storedUser);
    setLoading(true);
    navigate(redirectUrl);
  };

  return (
    <div className="min-h-screen bg-surface-950 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-surface-800 bg-surface-900/95 p-8 shadow-2xl">
        <h1 className="text-3xl font-semibold text-white mb-4">Sign in</h1>
        <p className="text-sm text-surface-400 mb-6">Use a local development account to access HireLattice.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-surface-300">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-surface-700 bg-surface-950 px-4 py-3 text-white outline-none focus:border-primary-500"
            />
          </label>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-500 disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-sm text-surface-400">
          Don’t have an account? <Link to={signUpUrl} className="text-primary-400 hover:text-primary-300">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export function SignUp({ appearance, redirectUrl = "/dashboard", signInUrl = "/sign-in" }) {
  if (clerkEnabled) {
    return <RealSignUp appearance={appearance} redirectUrl={redirectUrl} signInUrl={signInUrl} />;
  }

  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState("candidate");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !firstName.trim() || !lastName.trim()) {
      setError("Email, first name, and last name are required.");
      return;
    }

    const user = {
      id: `dev-user-${trimmedEmail}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      publicMetadata: { role },
      role,
      emailAddresses: [{ emailAddress: trimmedEmail }],
      fullName: `${firstName.trim()} ${lastName.trim()}`,
    };

    auth.signIn(user);
    setLoading(true);

    if (role === "candidate") {
      try {
        await authAPI.register({
          email: trimmedEmail,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim() || null,
        });
      } catch (err) {
        setError(err.message || "Failed to register candidate.");
        setLoading(false);
        return;
      }
    }

    navigate(redirectUrl);
  };

  return (
    <div className="min-h-screen bg-surface-950 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-3xl border border-surface-800 bg-surface-900/95 p-8 shadow-2xl">
        <h1 className="text-3xl font-semibold text-white mb-4">Create an account</h1>
        <p className="text-sm text-surface-400 mb-6">Use a local development account to access HireLattice in this environment.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-surface-300">
              First Name
              <input
                type="text"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-surface-700 bg-surface-950 px-4 py-3 text-white outline-none focus:border-primary-500"
              />
            </label>
            <label className="block text-sm font-medium text-surface-300">
              Last Name
              <input
                type="text"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-surface-700 bg-surface-950 px-4 py-3 text-white outline-none focus:border-primary-500"
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-surface-300">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-surface-700 bg-surface-950 px-4 py-3 text-white outline-none focus:border-primary-500"
            />
          </label>
          <label className="block text-sm font-medium text-surface-300">
            Role
            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-surface-700 bg-surface-950 px-4 py-3 text-white outline-none focus:border-primary-500"
            >
              <option value="candidate">Candidate</option>
              <option value="recruiter">Recruiter</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-surface-300">
            Phone (optional)
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-surface-700 bg-surface-950 px-4 py-3 text-white outline-none focus:border-primary-500"
            />
          </label>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-500 disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-sm text-surface-400">
          Already have an account? <Link to={signInUrl} className="text-primary-400 hover:text-primary-300">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
