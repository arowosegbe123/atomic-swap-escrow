// Syntax-checks the inline <script> of web/index.html. Run: node tools/check-page.js
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "web", "index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!scripts.length) { console.error("no inline script found"); process.exit(1); }
scripts.forEach(s => new Function(s));
console.log("web/index.html: script syntax OK (" + scripts.length + " inline script)");
