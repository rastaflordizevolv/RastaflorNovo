import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initNetworkListener } from "./lib/offline";

// Initialize network listener for offline support
initNetworkListener();

createRoot(document.getElementById("root")!).render(<App />);
