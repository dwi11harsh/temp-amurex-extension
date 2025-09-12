import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="h-screen flex flex-col m-0 p-0 overflow-hidden bg-black">
      <Navbar />
      <App />
      <Footer />
    </div>
  </StrictMode>,
);
