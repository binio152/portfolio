// Render the actual 3D kiosk content without GPU/browser; check every
// language and all 15 slots. Does not claim pixel-measured browser layout.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createRequire} from "node:module";
import {buildSync} from "esbuild";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
const require=createRequire(import.meta.url);
const built=buildSync({entryPoints:["src/story-ui/ScreenContent.tsx"],bundle:true,write:false,platform:"node",format:"cjs",jsx:"automatic",external:["react","react-dom","lucide-react"]});
const module={exports:{}};new Function("require","module","exports",built.outputFiles[0].text)(require,module,module.exports);
const {ScreenContent}=module.exports;
const expected=["Hepi Warehouse","Hepi Store","Hepi Bike","Hepi English","Hepi Audio","Hepi Blog","Hepi PDF","Hepi Files","Hepi Merge","Hepi Note","Hepi Daily","Hepi Habit"];
const future={vi:"Đang phát triển",en:"Coming soon",ko:"개발 중"};
for(const locale of ["vi","en","ko"])for(const mapped of [true,false]){
 const markup=renderToStaticMarkup(React.createElement(ScreenContent,{id:"projects",locale,onBack(){},onAction(){},onEntry(){},reducedMotion:true,mapped}));
 const titles=[...markup.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map(m=>m[1]);
 assert.deepEqual(titles,[...expected,...Array(3).fill(future[locale])]);
 assert.equal((markup.match(/data-project="/g)??[]).length,12);
 assert.equal((markup.match(/class="tx-project-placeholder"/g)??[]).length,3);
 assert.equal((markup.match(/viewBox="0 0 12 12"/g)??[]).length,15);
 assert.equal((markup.match(/<article/g)??[]).length,15);
 assert(markup.includes("12 "));
}
const css=fs.readFileSync("src/story-ui/screen-ui.css","utf8");
assert(css.includes("grid-template-rows:repeat(4,minmax(0,1fr)) minmax(0,.47fr)"));
assert(css.includes("grid-template-columns:repeat(3,minmax(0,1fr))"));
assert(css.includes("[data-mapped=true] .tx-native-screen[data-screen=projects] .tx-device-scroll{overflow:hidden"));
for(const i of [9,10,11])assert(css.includes('data-project="'+i+'"'));
const src=fs.readFileSync("src/story-ui/ScreenContent.tsx","utf8"),raw=src.slice(src.indexOf("const projectSprites=["),src.indexOf("] as const;",src.indexOf("const projectSprites=[")));
const rows=[...raw.matchAll(/"([.123]{12})"/g)].map(m=>m[1]);
assert.equal(rows.length,144,"all 12 sprite grids have 12 rows of 12 pixels");
assert.equal(new Set(Array.from({length:12},(_,i)=>rows.slice(i*12,i*12+12).join(""))).size,12);
console.log(JSON.stringify({realProjects:12,futureSlots:3,locales:3,renderedCases:6,exactRows:5,pixelSprites:12,mappedGrid:"3 columns, 4 full rows + compact fifth row"},null,2));
