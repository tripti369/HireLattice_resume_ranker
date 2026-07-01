import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider } from "@/lib/clerk.jsx";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App.jsx";
import "./index.css";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1e293b",
              color: "#f1f5f9",
              border: "1px solid #334155",
            },
            success: { iconTheme: { primary: "#6366f1", secondary: "#f1f5f9" } },
          }}
        />
      </BrowserRouter>
    </ClerkProvider>
  </React.StrictMode>
);
