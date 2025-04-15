import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Import Remix Icon CSS
import "remixicon/fonts/remixicon.css";

// Import Fonts
import "@fontsource/orbitron/400.css";
import "@fontsource/orbitron/500.css";
import "@fontsource/orbitron/600.css";
import "@fontsource/orbitron/700.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";

createRoot(document.getElementById("root")!).render(<App />);
