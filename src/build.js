/* Builds a single self-contained index.html from src/draft-war-room.jsx.
   Usage:  npm install  &&  npm run build   */
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src", "draft-war-room.jsx");
const OUT = path.join(ROOT, "index.html");

let src = fs.readFileSync(SRC, "utf8");
src = src.replace(/import \{[^}]*\} from "react";\n?/, "");
src = src.replace(/import \{[\s\S]*?\} from "lucide-react";\n?/, "");
src = src.replace("export default function DraftWarRoom", "function DraftWarRoom");

// Minimal inline replacements for the lucide-react icons the app uses.
const ICONS = {
  Star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  RefreshCw:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  Wifi:'<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.86a10 10 0 0 1 14 0"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/>',
  WifiOff:'<path d="M12 20h.01"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/><path d="M5 12.86a10 10 0 0 1 5.17-2.69"/><path d="M19 12.86a10 10 0 0 0-2.01-1.52"/><path d="M2 8.82a15 15 0 0 1 4.18-2.64"/><path d="M22 8.82a15 15 0 0 0-11.29-3.76"/><path d="m2 2 20 20"/>',
  Search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  Activity:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  ChevronRight:'<path d="m9 18 6-6-6-6"/>',
  Settings2:'<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  Trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  Users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  Clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  AlertTriangle:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  CheckCircle2:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  Circle:'<circle cx="12" cy="12" r="10"/>',
};
const iconJs = Object.entries(ICONS).map(([n, p]) =>
  `function ${n}({ size = 18, strokeWidth = 2, ...p }) { return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", dangerouslySetInnerHTML: { __html: ${JSON.stringify(p)} }, ...p }); }`
).join("\n");

const entry = `
import React from "react";
import { createRoot } from "react-dom/client";
const { useState, useEffect, useMemo, useRef, useCallback } = React;
if (!window.storage) {
  window.storage = {
    get: async (k) => { const v = localStorage.getItem(k); return v == null ? null : { value: v }; },
    set: async (k, v) => { localStorage.setItem(k, v); },
    delete: async (k) => { localStorage.removeItem(k); },
  };
}
${iconJs}
${src}
try {
  createRoot(document.getElementById("root")).render(React.createElement(DraftWarRoom));
} catch (e) {
  document.getElementById("root").innerHTML = '<pre style="color:#ff8080;padding:24px;white-space:pre-wrap;font:13px monospace">App failed to start:\\n' + (e && e.stack || e) + '</pre>';
}
`;

(async () => {
  const result = await esbuild.build({
    stdin: { contents: entry, resolveDir: ROOT, loader: "jsx" },
    bundle: true, minify: true, write: false,
    format: "iife", jsx: "transform",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  let bundle = result.outputFiles[0].text;
  bundle = bundle.replace(/<\/script>/gi, "<\\/script>");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>Dynasty Draft War Room</title>
<style>html,body{margin:0;background:#0a0c10}#root{min-height:100vh}.boot{color:#8a93a3;font:14px system-ui;padding:28px}</style>
</head>
<body>
<div id="root"><div class="boot">Loading the war room\u2026</div></div>
<script>window.addEventListener("error",function(e){var r=document.getElementById("root");if(r&&r.querySelector(".boot")){r.innerHTML='<pre style="color:#ff8080;padding:24px;white-space:pre-wrap;font:13px monospace">Error:\\n'+(e.message||e)+'</pre>';}});</script>
<script>
${bundle}
</script>
</body>
</html>
`;
  fs.writeFileSync(OUT, html);
  console.log("Built index.html (" + html.length + " bytes)");
})();
