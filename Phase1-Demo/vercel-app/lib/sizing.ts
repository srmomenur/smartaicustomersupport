// Deterministic sizing from the KB's May-Sept table (30°C target, uncovered 6h).
// Longer seasons bump to next size. Always oversize per HP4P's golden rule.
type Season = "may-sept" | "april-oct" | "all-year";

const BUCKETS = [
  { max: 6,  minKw: 5,  recommend: "Thermotec Mini 5kW or Neo 7kW" },
  { max: 10, minKw: 7,  recommend: "Thermotec Neo 7kW" },
  { max: 15, minKw: 9,  recommend: "Thermotec Neo 12kW" },
  { max: 20, minKw: 12, recommend: "Thermotec Neo 12kW or Inverter Pro 12kW" },
  { max: 30, minKw: 17, recommend: "Thermotec Neo 17kW or Inverter Pro 17kW" },
  { max: 45, minKw: 22, recommend: "Thermotec Neo 22kW or Inverter Pro 22kW" },
  { max: 60, minKw: 22, recommend: "Thermotec Inverter Pro 22kW (may need 2 units in parallel)" },
];

export function computeSizing(input: {
  volume_m3?: number; length_m?: number; width_m?: number; depth_m?: number;
  season?: Season; indoor?: boolean; solar_cover?: boolean;
}) {
  let volume = input.volume_m3;
  if (!volume && input.length_m && input.width_m) {
    const d = input.depth_m ?? 1.4;
    volume = Math.round(input.length_m * input.width_m * d * 10) / 10;
  }
  if (!volume || volume <= 0) {
    return { ok: false, error: "Need pool volume in m³, or length × width (and optionally depth) in metres." };
  }
  const bucket = BUCKETS.find((b) => volume! <= b.max) ?? BUCKETS[BUCKETS.length - 1];
  const seasonBump =
    input.season === "all-year" ? 2 : input.season === "april-oct" ? 1 : 0;
  const idx = Math.min(BUCKETS.indexOf(bucket) + seasonBump, BUCKETS.length - 1);
  const final = BUCKETS[idx];
  const notes: string[] = [];
  if (input.indoor) notes.push("Indoor pool: consider dehumidification (Heatstar Gemini) alongside the heat pump.");
  if (!input.solar_cover) notes.push("Add a solar cover — uncovered pools lose 2–3× more heat, and running cost drops sharply.");
  notes.push("HeatPumps4Pools' golden rule: always oversize; inverters especially benefit from being one size larger.");
  return {
    ok: true, volume_m3: volume, season: input.season ?? "may-sept",
    recommended_min_kw: final.minKw, recommendation: final.recommend, notes,
    disclaimer: "Estimate only. A free consultation confirms the right model for your pool.",
  };
}
