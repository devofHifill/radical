import { readFileSync, writeFileSync } from "node:fs";
const cssOrder = ["css/style.css","css/animations.css","css/responsive.css"];
const jsOrder  = ["js/main.js","js/gsap.js","js/smoothScroll.js","js/cursor.js","js/preloader.js"];
let css = cssOrder.map(f => readFileSync(f,"utf8")).join("\n");
css = css.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ").replace(/\s*([{}:;,>])\s*/g,"$1").replace(/;}/g,"}").trim();
writeFileSync("css/app.min.css", css);
const js = jsOrder.map(f => readFileSync(f,"utf8")).join("\n;\n");
writeFileSync("js/app.min.js", js);
console.log("wrote css/app.min.css ("+css.length+"b) and js/app.min.js ("+js.length+"b)");
