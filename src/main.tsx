import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 2500,
        style: {
          background: "#111827",
          color: "#f3f4f6",
          border: "1px solid #374151",
          fontSize: "0.875rem",
        },
        success: {
          iconTheme: {
            primary: "#10b981",
            secondary: "#111827",
          },
        },
      }}
    />
  </StrictMode>,
);
