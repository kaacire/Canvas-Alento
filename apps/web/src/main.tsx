import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import "./styles/base.css";
import "./styles/themes/romantic-diary.css";
import "./styles/themes/monochrome.css";
import "./styles/themes/doodle.css";
import "./styles/themes/modern-pastel.css";
import "./styles/card.css";
import "./styles/player.css";
import "./styles/editor.css";
import "./styles/shell.css";
import "./styles/pages.css";
import "./styles/step2.css";
import "./styles/step3.css";
import "./styles/step4.css";
import "./styles/step5.css";
import "./styles/site-themes.css";
import "./styles/mobile.css";
import { AuthProvider } from "./lib/auth";
import { applyTheme } from "./lib/theme";
import { applySiteTheme, getSavedSiteTheme } from "./lib/siteTheme";

applyTheme("ROMANTIC_DIARY");
applySiteTheme(getSavedSiteTheme());

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
