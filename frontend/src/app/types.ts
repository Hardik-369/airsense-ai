export interface City {
  name: string;
  lat: number;
  lon: number;
  waqi_station: string;
}

export interface CurrentData {
  city: string;
  aqi: number;
  dominant_pollutant: string;
  pollutants: Record<string, number>;
  category: string;
  color: string;
  timestamp: string;
  station_name: string;
  lat?: number;
  lon?: number;
}

export interface TrendSeries {
  date: string;
  aqi: number;
}

export interface TrendData {
  city: string;
  series: TrendSeries[];
  trend_flag: string;
  trend_summary: string;
  pct_change: number;
  projected_next_24h: number;
}

export interface AskResponse {
  answer: string;
  recommendation: string;
  grounded_data: Record<string, { current: CurrentData; trend: TrendData }>;
  cities_referenced: string[];
}

export interface ActionPlanResponse {
  city: string;
  official_action_plan: string[];
  citizen_advisory: string;
}

export const CATEGORY_META: Record<string, { label: string; border: string; dot: string; text: string; glow: string }> = {
  Good:        { label: "Good",        border: "border-l-emerald-400", dot: "bg-emerald-400", text: "text-emerald-400", glow: "shadow-emerald-400/10" },
  Satisfactory:{ label: "Satisfactory",border: "border-l-lime-400",    dot: "bg-lime-400",    text: "text-lime-400",    glow: "shadow-lime-400/10" },
  Moderate:    { label: "Moderate",    border: "border-l-yellow-400",  dot: "bg-yellow-400",  text: "text-yellow-400",  glow: "shadow-yellow-400/10" },
  Poor:        { label: "Poor",        border: "border-l-orange-400",  dot: "bg-orange-400",  text: "text-orange-400",  glow: "shadow-orange-400/10" },
  "Very Poor": { label: "Very Poor",   border: "border-l-red-400",     dot: "bg-red-400",     text: "text-red-400",     glow: "shadow-red-400/10" },
  Severe:      { label: "Severe",      border: "border-l-purple-400",  dot: "bg-purple-400",  text: "text-purple-400",  glow: "shadow-purple-400/10" },
  "No Data":   { label: "No Data",     border: "border-l-white/10",    dot: "bg-white/20",    text: "text-white/30",    glow: "shadow-white/5" },
};

export const CITIES: City[] = [
  { name: "Delhi", lat: 28.6139, lon: 77.2090, waqi_station: "Delhi" },
  { name: "Mumbai", lat: 19.0760, lon: 72.8777, waqi_station: "Mumbai" },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946, waqi_station: "Bengaluru" },
  { name: "Pune", lat: 18.5204, lon: 73.8567, waqi_station: "Pune" },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639, waqi_station: "Kolkata" },
  { name: "Chennai", lat: 13.0827, lon: 80.2707, waqi_station: "Chennai" },
  { name: "Hyderabad", lat: 17.3850, lon: 78.4867, waqi_station: "Hyderabad" },
  { name: "Ahmedabad", lat: 23.0225, lon: 72.5714, waqi_station: "Ahmedabad" },
  { name: "Satara", lat: 17.6805, lon: 73.9961, waqi_station: "Satara" },
  { name: "Lucknow", lat: 26.8467, lon: 80.9462, waqi_station: "Lucknow" },
];
