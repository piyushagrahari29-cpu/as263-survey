// Zafrabad (AC 371) survey settings.
window.SURVEY_CONFIG = {
  supabaseUrl: "https://ltszgncjcnbzomnzqaft.supabase.co",
  supabaseAnonKey: "sb_publishable_sULFhvNM25EeVFOqIP65nw_VSDJllgM",   // publishable key only; never the secret key
  target: 600,
  maxGpsAccuracyM: 100,      // GPS worse than this is flagged
  womenTarget: 276,          // 46% of 600, same as the 2027 draft roll
  ageTarget: [101, 325, 174],// 18–29, 30–49, 50+: draft-roll shares of 600
  minWomenShare: 0.40,       // dashboard warns below this
  backcheckShare: 0.10,      // share of completes drawn for back-check calls
  clusterMeters: 30,         // 4+ interviews by one surveyor within this distance on one day are flagged
  villageMaxKm: 3            // GPS further than this from the centre of the stop's village is flagged
};
