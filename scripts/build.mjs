import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
const root=new URL("../",import.meta.url),out=new URL("../_site/",import.meta.url);
await mkdir(new URL("data/",out),{recursive:true});
for(const name of ["index.html","assets","data/routes.json","data/snapshot.json","data/snapshot.js","data/site-config.js"])await cp(new URL(name,root),new URL(name,out),{recursive:true});
const snapshot=JSON.parse(await readFile(new URL("data/snapshot.json",root),"utf8"));
await writeFile(new URL("data/snapshot.js",out),`globalThis.BATAAN_DAAN_SNAPSHOT = ${JSON.stringify(snapshot)};\n`);
if(/^[\w.-]+\/[\w.-]+$/.test(process.env.GITHUB_REPOSITORY||""))await writeFile(new URL("data/site-config.js",out),`globalThis.BATAAN_DAAN_CONFIG = ${JSON.stringify({repositoryUrl:`https://github.com/${process.env.GITHUB_REPOSITORY}`})};\n`);
console.log("Built Bataan Daan in _site/");
