import "dotenv/config";
import { db } from "../lib/supabase.js";

// Curated demo catalogue. Replace with a live catalogue integration in production.
const products = [
  ["Thermotec Mini 5kW", "£550", 550, "Compact inverter heat pump for small pools", true],
  ["Thermotec Neo 7kW", "£1,095", 1095, "Efficient inverter model for small outdoor pools", true],
  ["Thermotec Neo 12kW", "£1,695", 1695, "Popular inverter model for medium pools", true],
  ["Thermotec Neo 17kW", "£2,295", 2295, "High-efficiency option for medium-large pools", true],
  ["Thermotec Neo 22kW", "£2,895", 2895, "Powerful inverter model for larger pools", true],
  ["Thermotec Inverter Pro 12kW", "£2,195", 2195, "Cold-weather capable inverter heat pump", true],
  ["Thermotec Inverter Pro 17kW", "£2,795", 2795, "Cold-weather capable model for large pools", true],
  ["Thermotec Inverter Pro 22kW", "£3,395", 3395, "Premium high-capacity inverter heat pump", true],
  ["Heat Pump Winter Cover", "£89", 89, "Protective cover for compatible heat pumps", true],
  ["Pool Heat Retention Cover", "£249", 249, "Helps reduce heat loss and running costs", true],
].map(([name, price, price_min, details, in_stock]) => ({
  external_key: String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name,
  category: "Heat pumps & accessories",
  price,
  price_min,
  details,
  in_stock,
  url: null,
  search_text: `${name} ${details}`.toLowerCase(),
}));

const { error: clearError } = await db.from("products").delete().neq("external_key", "");
if (clearError) throw new Error(clearError.message);

const { error } = await db.from("products").insert(products);
if (error) throw new Error(error.message);

console.log("Seeded 10 curated demo products into Supabase.");
