import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { HelmetProvider } from "react-helmet-async";

// The Boston landing page ships route-specific metadata for non-JS clients.
// React owns the corresponding head elements after startup; remove only the
// marked static tags so they cannot survive SPA navigation or duplicate tags.
document.head.querySelectorAll("[data-static-receptionist-seo]").forEach((tag) => tag.remove());

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>,
);
