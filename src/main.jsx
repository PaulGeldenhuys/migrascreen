import React from "react";
import { createRoot } from "react-dom/client";
import MigraScreen from "./MigraScreen.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <MigraScreen />
  </React.StrictMode>
);
