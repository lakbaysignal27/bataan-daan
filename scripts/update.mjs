import { readFile, writeFile } from "node:fs/promises";
import { validateForecast } from "./lib.mjs";
const root=new URL("../",import.meta.url);
const snapshotFile=new URL("data/snapshot.json",root);
const routeConfig=JSON.parse(await readFile(new URL("data/routes.json",root),"utf8"));
let previous={};try{previous=JSON.parse(await readFile(snapshotFile,"utf8"));}catch{}
const now=new Date(), checkedAt=now.toISOString();
const next={...previous,generatedAt:checkedAt,routes:routeConfig.routes,stationData:previous.stationData||{},weather:{...(previous.weather||{}),status:"error",checkedAt,lastSuccessAt:previous.weather?.lastSuccessAt||null,message:"Forecast check failed; previous model data may be outdated."},advisories:{...(previous.advisories||{}),status:"error",checkedAt,lastSuccessAt:previous.advisories?.lastSuccessAt||null,alerts:Array.isArray(previous.advisories?.alerts)?previous.advisories.alerts:[],message:"Abiso Bataan could not be checked; previous notice data may be outdated."}};
try{
  const latitude=routeConfig.stations.map(s=>s.latitude).join(","),longitude=routeConfig.stations.map(s=>s.longitude).join(",");
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,precipitation,wind_speed_10m&hourly=precipitation_probability,precipitation&forecast_days=1&timezone=Asia%2FManila`;
  const response=await fetch(url,{headers:{accept:"application/json","user-agent":"Bataan-Daan/1.0 (public civic tracker)"},signal:AbortSignal.timeout(25000)});
  if(!response.ok)throw new Error(`Open-Meteo returned HTTP ${response.status}`);
  const payload=await response.json();
  if(!Array.isArray(payload)||payload.length!==routeConfig.stations.length)throw new Error("Open-Meteo returned an incomplete route forecast set");
  const stations={};routeConfig.stations.forEach((station,index)=>{stations[station.id]=validateForecast(payload[index],station,checkedAt);});
  next.weather={status:"ok",checkedAt,lastSuccessAt:checkedAt,stations,message:"Open-Meteo model forecasts checked."};
  console.log(`Open-Meteo checked ${Object.keys(stations).length} route endpoints.`);
}catch(error){next.weather.message=String(error?.message||error).slice(0,250);console.error(next.weather.message);}
try{
  const response=await fetch(`https://lakbaysignal27.github.io/abiso-bataan/data/snapshot.json?check=${Date.now()}`,{headers:{accept:"application/json","cache-control":"no-cache"},signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw new Error(`Abiso Bataan returned HTTP ${response.status}`);
  const upstream=await response.json();
  const fresh=upstream?.source?.status==="ok"&&Number.isFinite(Date.parse(upstream.source.lastSuccessAt))&&(Date.now()-Date.parse(upstream.source.lastSuccessAt))<=90*60*1000;
  if(!fresh)throw new Error("Abiso Bataan PAGASA snapshot is stale or unavailable");
  next.advisories={status:"ok",checkedAt,lastSuccessAt:upstream.source.lastSuccessAt,alerts:Array.isArray(upstream.alerts)?upstream.alerts:[],message:"PAGASA notices checked through Abiso Bataan."};
  console.log(`Abiso Bataan advisory snapshot checked; ${next.advisories.alerts.length} active notice(s).`);
}catch(error){next.advisories.message=String(error?.message||error).slice(0,250);console.error(next.advisories.message);}
await writeFile(snapshotFile,JSON.stringify(next,null,2)+"\n");
if(next.weather.status!=="ok"||next.advisories.status!=="ok")process.exitCode=1;
