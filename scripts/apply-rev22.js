/* rev22 installer — run from the project root:  node apply-rev22.js
   Patches src/components/menu/MenuExplorer.jsx (showcase to the top + colour band per category)
   and appends the rev22 block to src/app/globals.css. Safe to run twice. Makes a .bak first. */
const fs=require("fs"),path=require("path");
const root=process.cwd();
const ME=path.join(root,"src/components/menu/MenuExplorer.jsx"),CSS=path.join(root,"src/app/globals.css");
function fail(m){console.error("STOP: "+m);process.exit(1);}
if(!fs.existsSync(ME))fail("run this from the project root (MenuExplorer.jsx not found)");
let t=fs.readFileSync(ME,"utf8");const crlf=t.includes("\r\n");t=t.replace(/\r\n/g,"\n");
if(t.includes("CategoryBand")){console.log("MenuExplorer already patched - skipping");}
else{
 fs.writeFileSync(ME+".bak-rev22",fs.readFileSync(ME));
 /* 1. imports */
 if(!/import MenuShowcase/.test(t))t=t.replace(/(import MenuCard[^\n]*\n)/,'$1import MenuShowcase from "./MenuShowcase";\n');
 t=t.replace(/(import MenuShowcase[^\n]*\n)/,'$1import CategoryBand from "./CategoryBand"; /* rev22: colour band per category */\n');
 /* 2. remove the old showcase line (+ its comment) wherever it is */
 t=t.replace(/[ \t]*\{\/\*[^\n]*rev20[^\n]*\*\/\}\n/g,"");
 t=t.replace(/[ \t]*\{active\s*===\s*"all"\s*&&\s*!query\s*&&\s*!degraded\s*&&\s*<MenuShowcase[^\n]*\/>\}\n/g,"");
 /* 3. put it first inside .menu-page */
 const ins='$1\n      {/* rev22: showcase opens the page. Only on the full menu, not while searching. Rollback: delete this line */}\n      {active === "all" && !query && !degraded && <MenuShowcase groups={groups} />}';
 if(!/<div className="menu-page">/.test(t))fail("could not find <div className=\"menu-page\">");
 t=t.replace(/(<div className="menu-page">)/,ins);
 /* 4. category heading -> CategoryBand, give the map an index */
 if(!/<div className="category-heading">[\s\S]*?<\/div>/.test(t))fail("could not find category-heading block");
 t=t.replace(/<div className="category-heading">[\s\S]*?<\/div>/,'<CategoryBand group={group} index={groupIndex} />');
 if(!/filtered\s*\.map\(\s*\(?\s*group\s*\)?\s*=>/.test(t))fail("could not find filtered.map(group =>");
 t=t.replace(/filtered\s*\.map\(\s*\(?\s*group\s*\)?\s*=>/,"filtered.map((group, groupIndex) =>");
 if(crlf)t=t.replace(/\n/g,"\r\n");
 fs.writeFileSync(ME,t);console.log("MenuExplorer.jsx patched (backup: MenuExplorer.jsx.bak-rev22)");
}
let c=fs.readFileSync(CSS,"utf8");
if(c.includes("rev22: whole-page motion"))console.log("globals.css already has rev22 - skipping");
else{fs.appendFileSync(CSS,"\n"+fs.readFileSync(path.join(__dirname,"globals_rev22.css"),"utf8"));console.log("globals.css updated");}
console.log("Done. Restart nothing - just refresh /menu (Ctrl+Shift+R).");
