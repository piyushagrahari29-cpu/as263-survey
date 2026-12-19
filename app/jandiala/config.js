// Jandiala (AC 14, SC) Round 3 survey settings. Own Supabase project: jandiala-r3-survey.
window.SURVEY_CONFIG = {
  supabaseUrl: "https://hndrspxvzjubmpqaukkz.supabase.co",
  supabaseAnonKey: "sb_publishable_Cq-prl_a63dsL0_ACasKgA_JbFaWAdO",   // publishable key only; never the secret key
  target: 3300,              // 1,100 per region: Jandiala, Tarsikka, Mehta
  perRegion: 1100,
  maxGpsAccuracyM: 100,      // GPS worse than this is flagged
  minWomenShare: 0.45,       // plan is 50% women; dashboard warns below this
  minInterviewSec: 240,      // shorter completes are flagged; set to ~60% of the pilot median
  backcheckShare: 0.10,      // share of completes drawn for back-check calls
  clusterMeters: 30,         // 4+ interviews by one surveyor within this distance on one day are flagged
  villageMaxKm: 4            // GPS further than this from the village point is flagged (only villages with a checked map point)
};
