export function parsePhtTime(value) {
  if (typeof value !== "string") return NaN;
  const text=value.trim();
  if (/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(text)) return Date.parse(text+":00+08:00");
  if (/^\d{4}-\d\d-\d\d \d\d:\d\d(?::\d\d)?$/.test(text)) return Date.parse(text.replace(" ","T")+(text.length===16?":00":"")+"+08:00");
  return Date.parse(text);
}

export function maxRainChanceNext3h(hourly, now=Date.now()) {
  if (!Array.isArray(hourly?.time) || !Array.isArray(hourly?.precipitation_probability) || hourly.time.length!==hourly.precipitation_probability.length) return null;
  const start=hourly.time.findIndex(value=>parsePhtTime(value)>=now-30*60*1000);
  if(start<0)return null;
  const values=hourly.precipitation_probability.slice(start,start+3).filter(Number.isFinite);
  return values.length?Math.max(...values):null;
}

export function validateForecast(raw, station, fetchedAt, now=Date.now()) {
  if (!raw?.current || !Number.isFinite(raw.current.temperature_2m) || !Number.isFinite(raw.current.wind_speed_10m) || !raw?.hourly) throw new Error(`Incomplete Open-Meteo forecast for ${station.id}`);
  return { id:station.id, name:station.name, latitude:raw.latitude, longitude:raw.longitude, fetchedAt, temperature:raw.current.temperature_2m, precipitation:raw.current.precipitation ?? null, windSpeed:raw.current.wind_speed_10m, rainChanceNext3h:maxRainChanceNext3h(raw.hourly,now) };
}
