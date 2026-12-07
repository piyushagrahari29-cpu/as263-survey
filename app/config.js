// =====================================================================
// SETTINGS — the only file you need to edit before going live.
// =====================================================================
window.SURVEY_CONFIG = {
  // From Supabase: Project Settings → API (or "API Keys").
  supabaseUrl: "https://ltszgncjcnbzomnzqaft.supabase.co",
  // The "anon public" key, or the "publishable" key (starts with sb_publishable_).
  // Never paste the service_role / secret key here.
  supabaseAnonKey: "sb_publishable_sULFhvNM25EeVFOqIP65nw_VSDJllgM",

  // Valid-interview targets per area (codes: KAR = Kareli, BAZ = Bazaar, NAI = Naini).
  // Option A (1,100 total) shown. For Option B use 1100 for each area.
  targets: { KAR: 367, BAZ: 367, NAI: 366 },

  // Quality-control thresholds used by the dashboard flags.
  minInterviewSec: 600,      // shorter interviews are flagged (set after the pilot)
  maxGpsAccuracyM: 100,      // GPS worse than this is flagged
  minWomenShare: 0.40,       // dashboard warns if women fall below this share
  backcheckShare: 0.10,      // share of completes drawn for back-check calls
  clusterMeters: 30,         // 4+ interviews by one interviewer within this distance on one day are flagged

  // Optional: polling-station locations, to flag interviews far from the booth entered.
  // Format: { "112": [25.4301, 81.8463], "113": [25.4320, 81.8501] }
  boothLocations: {},
  boothMaxKm: 1.5
};
