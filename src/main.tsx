import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { HelmetProvider } from "react-helmet-async";

// These pages ship route-specific metadata for non-JS clients.
// React owns the corresponding head elements after startup; remove only the
// marked static tags so they cannot survive SPA navigation or duplicate tags.
document.head.querySelectorAll("[data-static-receptionist-seo], [data-static-lead-follow-up-seo], [data-static-home-services-seo], [data-static-boston-missed-calls-seo]").forEach((tag) => tag.remove());

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>,
);
