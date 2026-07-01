import { SignIn } from "@/lib/clerk.jsx";
import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-surface-950 flex flex-col items-center justify-center p-6">
      <Link to="/" className="flex items-center gap-2.5 mb-8">
        <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-xl text-white">HireLattice</span>
      </Link>
      <SignIn
        appearance={{
          variables: {
            colorBackground: "#0f172a",
            colorInputBackground: "#1e293b",
            colorInputText: "#f1f5f9",
            colorText: "#f1f5f9",
            colorTextSecondary: "#94a3b8",
            colorPrimary: "#6366f1",
            borderRadius: "12px",
          },
          elements: {
            card: "bg-surface-900 border border-surface-800 shadow-2xl",
            headerTitle: "text-white font-bold",
            formButtonPrimary: "bg-primary-600 hover:bg-primary-500",
            footerActionLink: "text-primary-400 hover:text-primary-300",
          },
        }}
        redirectUrl="/dashboard"
        signUpUrl="/sign-up"
      />
    </div>
  );
}
