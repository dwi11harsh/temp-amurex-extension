import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="m-0 flex h-screen flex-col overflow-hidden bg-black p-0">
      <Navbar />
      <App />
      <Footer />
    </div>
  </StrictMode>,
);
