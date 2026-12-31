import test from "node:test";
import assert from "node:assert/strict";
import { maxRainChanceNext3h, validateForecast } from "../scripts/lib.mjs";

const now=Date.parse("2026-12-31T07:00:00Z");
test("takes the highest probability in the next three forecast hours",()=>{
  const got=maxRainChanceNext3h({time:["2026-12-31T14:00","2026-12-31T15:00","2026-12-31T16:00","2026-12-31T17:00"],precipitation_probability:[10,45,80,25]},now);
  assert.equal(got,80);
});
test("returns unknown when the forecast has no usable probability values",()=>{
  assert.equal(maxRainChanceNext3h({time:["2026-12-31T14:00"],precipitation_probability:[null]},now),null);
});
test("labels a forecast with its route station and timestamp",()=>{
  const value=validateForecast({latitude:14.8,longitude:120.5,current:{temperature_2m:27,precipitation:0,wind_speed_10m:8},hourly:{time:["2026-12-31T14:00","2026-12-31T15:00"],precipitation_probability:[20,40]}},{id:"orani",name:"Orani"},new Date(now).toISOString(),now);
  assert.equal(value.name,"Orani");assert.equal(value.temperature,27);assert.equal(value.rainChanceNext3h,40);
});
test("rejects incomplete model data",()=>{
  assert.throws(()=>validateForecast({current:{temperature_2m:27}},{id:"bagac"},"2026-12-31T07:00:00.000Z"),/Incomplete Open-Meteo/);
});
