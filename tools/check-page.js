// Checks the web page before it goes live. Run: node tools/check-page.js
//  1. page scripts have no syntax errors   2. no inline or third-party scripts   3. ethers is the exact official file
const fs = require("fs"), path = require("path"), crypto = require("crypto"), vm = require("vm");
const web = path.join(__dirname, "..", "web");
const fail = m => { console.error("FAIL: " + m); process.exit(1); };
// sha384 of dist/ethers.umd.min.js in the official npm package ethers@6.13.4
const ETHERS = "ethers-6.13.4.umd.min.js";
const ETHERS_SHA384 = "6Zl0Pc8zjSz8KvmNeXRvUQgY4ryFb+BwDvKCmLYcBME0joAaru491tQgi9B7zsMM";

const html = fs.readFileSync(path.join(web, "index.html"), "utf8");
if (!/http-equiv="Content-Security-Policy"[^>]*script-src 'self';/.test(html)) fail("the Content-Security-Policy is missing or allows outside scripts");
const srcs = [];
for (const [tag, attrs] of html.matchAll(/<script\b([^>]*)>/gi)) {
  const src = (attrs.match(/\bsrc="([^"]+)"/) || [])[1];
  if (!src) fail("inline script found; put the code in web/app.js");
  if (!/^[\w.-]+$/.test(src)) fail("script is not hosted with this site: " + src);
  srcs.push(src);
}
for (const s of ["app.js", "theme.js", ETHERS]) if (!srcs.includes(s)) fail(s + " is not loaded by index.html");
for (const s of srcs) {
  const code = fs.readFileSync(path.join(web, s));
  if (s === ETHERS) {
    if (crypto.createHash("sha384").update(code).digest("base64") !== ETHERS_SHA384) fail(s + " does not match the official release");
  } else {
    try { new vm.Script(code.toString("utf8"), { filename: s }); } catch (e) { fail(s + ": " + e.message); }
  }
}
console.log("web page OK (" + srcs.join(", ") + ")");
