// Zafrabad (AC 371) survey settings.
window.SURVEY_CONFIG = {
  supabaseUrl: "https://ltszgncjcnbzomnzqaft.supabase.co",
  supabaseAnonKey: "sb_publishable_sULFhvNM25EeVFOqIP65nw_VSDJllgM",   // publishable key only; never the secret key
  target: 600,
  maxGpsAccuracyM: 100,      // GPS worse than this is flagged
  // Gender, age, 2022 / 2024 vote targets are per stop in routes.js (tools/zafrabad_targets.py).
  // Caste targets are in the database (zaf_config, key caste_reference).
  minWomenShare: 0.40,       // dashboard warns below this
  backcheckShare: 0.10,      // share of completes drawn for back-check calls
  clusterMeters: 30,         // 4+ interviews by one surveyor within this distance on one day are flagged
  villageMaxKm: 3            // GPS further than this from the centre of the stop's village is flagged
};
