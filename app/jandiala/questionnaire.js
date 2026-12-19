// =====================================================================
// QUESTIONNAIRE: Jandiala (AC 14, SC), Round 3. From the KoBo form (Punjabi + English) sent on 19 Dec 2026.
// Shared by the field app and the control room.
// Option format: [code, "Punjabi\nEnglish", extra]   extra "text" → write a name / verbatim.
// CODES ARE STORED IN THE DATA: once fieldwork starts never re-use or change a code.
// The KoBo "which village" list is replaced by the route stop (and a full list of the 90 areas).
// =====================================================================
window.LISTS={localities:[]};
(function(){
const pe=(p,e)=>p+"\n"+e;
const YN=[["1",pe("ਹਾਂ","Yes")],["2",pe("ਨਹੀਂ","No")]];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ICON=/\[\[(\w+)\]\]/g;
// Control room shows the English line; the field app shows both lines.
const short=l=>{const s=String(l).replace(ICON,"").split(" — ")[0].split("\n");return (s[1]||s[0]).trim()};
const plain=l=>String(l).replace(ICON,"").replace(/\n/g," / ");

const RELIGION=[["1",pe("ਸਿੱਖ","Sikh")],["2",pe("ਹਿੰਦੂ","Hindu")],["3",pe("ਮੁਸਲਿਮ","Muslim")],["4",pe("ਈਸਾਈ","Christian")]];
const CATEGORY=[["1",pe("ਅਨੁਸੂਚਿਤ ਜਾਤੀ","SC")],["2",pe("ਪਿਛੜਾ ਵਰਗ","OBC")],["3",pe("ਜਨਰਲ ਵਰਗ","General")],["4",pe("ਹੋਰ","Other")]];
const CASTE=[["1",pe("ਮਜ਼੍ਹਬੀ ਸਿੱਖ","Mazhabi Sikhs")],["2",pe("ਚਮਾਰ / ਰਵਿਦਾਸੀਆ","Chamars / Ravidasias")],["3",pe("ਆਦਿ-ਧਰਮੀ","Ad Dharmis")],["4",pe("ਵਾਲਮੀਕਿ","Valmikis")],["5",pe("ਬਾਜ਼ੀਗਰ","Bazigars")],
  ["6",pe("ਜੱਟ ਸਿੱਖ","Jat Sikhs")],["7",pe("ਖੱਤਰੀ","Khatris")],["8",pe("ਅਹਲੂਵਾਲੀਆ","Ahluwalias")],["9",pe("ਲੁਬਾਣਾ","Labanas")],["10",pe("ਸੂਦ","Soods")],["11",pe("ਬਾਣੀਆ / ਮਹਾਜਨ","Baniyas / Mahajans")],
  ["12",pe("ਰਾਜਪੂਤ","Rajputs")],["13",pe("ਅਰੋੜਾ","Aroras")],["14",pe("ਬ੍ਰਾਹਮਣ","Brahmins")],["15",pe("ਸੈਣੀ","Sainis")],["16",pe("ਕੰਬੋਜ","Kambojs")],["17",pe("ਨਾਈ","Nais (barber community)")],
  ["18",pe("ਝੀਂਵਰ","Jhinwars")],["19",pe("ਕੁਮ੍ਹਾਰ","Kumhars (potters)")],["20",pe("ਲੁਹਾਰ","Lohars (blacksmiths)")],["21",pe("ਤਰਖਾਣ / ਰਾਮਗੜ੍ਹੀਆ","Tarkhans / Ramgarhias (carpenters)")],
  ["22",pe("ਛੀਂਬਾ / ਦਰਜ਼ੀ","Chhimbas / Darzis (tailors)")],["23",pe("ਸੁਨਿਆਰ","Sunars (goldsmiths)")],["24",pe("ਘੁਮਾਰ","Ghumiars")],["25",pe("ਗੁੱਜਰ","Gujjars")],["26",pe("ਰਾਏ ਸਿੱਖ","Rai Sikhs")],
  ["97",pe("ਹੋਰ — ਲਿਖੋ","Other — write"),"text"]];
const OCC=[["1",pe("ਕਿਸਾਨ","Farmer")],["2",pe("ਖੇਤ ਮਜ਼ਦੂਰ","Agricultural labour")],["3",pe("ਦੁਕਾਨਦਾਰ / ਵਪਾਰੀ","Shopkeeper / Businessman")],["4",pe("ਸਰਕਾਰੀ ਨੌਕਰੀ","Government service")],
  ["5",pe("ਪ੍ਰਾਈਵੇਟ ਨੌਕਰੀ","Private service")],["6",pe("ਦਸਤਕਾਰ","Artisan")],["7",pe("NRI / ਪਰਿਵਾਰ ਦਾ ਮੈਂਬਰ ਵਿਦੇਸ਼ ਵਿੱਚ","NRI / family with member abroad")],["8",pe("ਘਰੇਲੂ ਔਰਤ","Homemaker")],
  ["9",pe("ਵਿਦਿਆਰਥੀ","Student")],["97",pe("ਹੋਰ","Other")]];
const ISSUES=[["1",pe("ਬੇਰੁਜ਼ਗਾਰੀ","Unemployment")],["2",pe("ਸੜਕਾਂ / ਬੁਨਿਆਦੀ ਢਾਂਚਾ","Roads, infrastructure")],["3",pe("ਪੀਣ ਵਾਲਾ ਪਾਣੀ","Drinking water")],["4",pe("ਸਿੰਚਾਈ / ਖੇਤੀ ਸੰਕਟ","Irrigation, agrarian distress")],
  ["5",pe("ਨਸ਼ਾ","Drug abuse")],["6",pe("ਬਿਜਲੀ","Electricity")],["7",pe("ਸਿੱਖਿਆ","Education")],["8",pe("ਸਿਹਤ ਸਹੂਲਤਾਂ","Health facilities")],["9",pe("ਭ੍ਰਿਸ਼ਟਾਚਾਰ","Corruption")],
  ["10",pe("ਕਾਨੂੰਨ ਵਿਵਸਥਾ","Law and order")],["11",pe("ਪਰਵਾਸ / ਵਿਦੇਸ਼ ਜਾਣ ਦਾ ਦਬਾਅ","Migration pressure")],["12",pe("ਸੀਵਰੇਜ / ਸਫਾਈ","Sewerage, sanitation")],["97",pe("ਹੋਰ — ਲਿਖੋ","Other — write"),"text"]];
const DRUGS=[["1",pe("ਬਹੁਤ ਗੰਭੀਰ","Very serious")],["2",pe("ਕੁਝ ਹੱਦ ਤੱਕ ਗੰਭੀਰ","Somewhat serious")],["3",pe("ਬਹੁਤ ਘੱਟ","Not very serious")],["4",pe("ਬਿਲਕੁਲ ਨਹੀਂ","Not a problem at all")],["98",pe("ਪਤਾ ਨਹੀਂ","Don't know")]];
// Preferred MLA. Named people are shown in random order; the "anyone from / undecided / anyone else" rows stay at the end.
const MLA_NAMED=[["1",pe("ਹਰਭਜਨ ਸਿੰਘ ਈ.ਟੀ.ਓ. [ਆਮ ਆਦਮੀ ਪਾਰਟੀ]","Harbhajan Singh E.T.O. [AAP]")],["2",pe("ਐਡਵੋਕੇਟ ਦਿਲਸ਼ੇਰ ਸਿੰਘ [ਵਾਰਿਸ ਪੰਜਾਬ ਦੇ]","Adv. Dilsher Singh [Waris Punjab De]")],
  ["3",pe("ਚਰਨਪ੍ਰੀਤ ਸਿੰਘ ਟੀਟੋ [ਕਾਂਗਰਸ]","Charanpreet Singh Tito [INC]")],["4",pe("ਅਮਨ ਸਿੰਘ ਨਾਟੀ [ਕਾਂਗਰਸ]","Aman Singh Nati [INC]")],
  ["19",pe("ਸੁਖਵਿੰਦਰ ਸਿੰਘ ਬੰਡਾਲਾ (ਡੈਨੀ ਬੰਡਾਲਾ) [ਕਾਂਗਰਸ]","Sukhwinder Singh Bandala (Danny Bandala) [INC]")],
  ["5",pe("ਸਤਿੰਦਰਜੀਤ ਸਿੰਘ ਛੱਜਲਵੱਡੀ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","Satinderjit Singh Chhajjalwaddi [BJP + SAD]")],["6",pe("ਸੰਦੀਪ ਸਿੰਘ AR [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","Sandeep Singh AR [BJP + SAD]")],
  ["7",pe("ਸੁਖਵਿੰਦਰ ਸਿੰਘ ਪਾਰਸ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","Sukhwinder Singh Paras [BJP + SAD]")],["8",pe("ਰਵਿੰਦਰ ਪਾਲ ਕੁੱਕੂ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","Ravinder Pal Kukku [BJP + SAD]")],
  ["9",pe("ਹਰਦੀਪ ਸਿੰਘ ਗਿੱਲ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","Hardeep Singh Gill [BJP + SAD]")],["10",pe("ਕੰਵਰਬੀਰ ਸਿੰਘ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","Kanwarbir Singh [BJP + SAD]")],
  ["11",pe("ਜਗਰੂਪ ਸਿੰਘ ਰੂਬੀ [ਆਮ ਆਦਮੀ ਪਾਰਟੀ]","Jagroop Singh Ruby [AAP]")],["12",pe("ਸਤਿੰਦਰ ਸਿੰਘ [ਆਮ ਆਦਮੀ ਪਾਰਟੀ]","Satinder Singh [AAP]")],["13",pe("ਅਮਨ ਵਿਰਕ [ਆਮ ਆਦਮੀ ਪਾਰਟੀ]","Aman Virk [AAP]")]];
const MLA_TAIL=[["14",pe("ਕਾਂਗਰਸ ਵਿੱਚੋਂ ਕੋਈ ਵੀ","Anyone from Congress")],["15",pe("ਆਮ ਆਦਮੀ ਪਾਰਟੀ ਵਿੱਚੋਂ ਕੋਈ ਵੀ","Anyone from AAP")],["16",pe("ਵਾਰਿਸ ਪੰਜਾਬ ਦੇ ਵਿੱਚੋਂ ਕੋਈ ਵੀ","Anyone from Waris Punjab De")],
  ["17",pe("ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ ਵਿੱਚੋਂ ਕੋਈ ਵੀ","Anyone from BJP + SAD")],["18",pe("ਅਜੇ ਤੈਅ ਨਹੀਂ","Undecided")],["20",pe("ਕੋਈ ਹੋਰ","Anyone else")]];
const VOTE=[["1",pe("ਆਮ ਆਦਮੀ ਪਾਰਟੀ","AAP")],["2",pe("ਭਾਰਤੀ ਰਾਸ਼ਟਰੀ ਕਾਂਗਰਸ","INC")],["3",pe("ਸ਼੍ਰੋਮਣੀ ਅਕਾਲੀ ਦਲ + ਭਾਰਤੀ ਜਨਤਾ ਪਾਰਟੀ","SAD + BJP")],["4",pe("ਵਾਰਿਸ ਪੰਜਾਬ ਦੇ","Waris Punjab De")],
  ["5",pe("ਬਹੁਜਨ ਸਮਾਜ ਪਾਰਟੀ","BSP")],["6",pe("ਸ਼੍ਰੋਮਣੀ ਅਕਾਲੀ ਦਲ (ਅੰਮ੍ਰਿਤਸਰ)","SAD (A)")],["7",pe("ਹੋਰ / ਆਜ਼ਾਦ","Other / Independent")],["8",pe("ਅਨਿਸ਼ਚਿਤ","Undecided")],["9",pe("ਇਹਨਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ","NOTA")]];
// 2022 Vidhan Sabha, AC 14 Jandiala: candidates in random order, "did not vote" last.
const V22_NAMED=[["1",pe("ਹਰਭਜਨ ਸਿੰਘ ਈ.ਟੀ.ਓ. (ਆਪ)","Harbhajan Singh E.T.O. (AAP)")],["2",pe("ਸੁਖਵਿੰਦਰ ਸਿੰਘ ਡੈਨੀ ਬੰਡਾਲਾ (ਕਾਂਗਰਸ)","Sukhwinder Singh Danny Bandala (INC)")],
  ["3",pe("ਸਤਿੰਦਰਜੀਤ ਸਿੰਘ ਛੱਜਲਵੱਡੀ (ਅਕਾਲੀ ਦਲ)","Satinderjit Singh Chhajjalwaddi (SAD)")],["4",pe("ਬਖਸ਼ੀਸ਼ ਸਿੰਘ ਉੱਪਲ (ਅਕਾਲੀ ਦਲ ਅੰਮ੍ਰਿਤਸਰ)","Bakhshish Singh Uppal (SAD Amritsar)")],
  ["5",pe("ਗੁਰਨਾਮ ਸਿੰਘ ਦਾਊਦ (ਆਜ਼ਾਦ)","Gurnam Singh Daud (IND)")],["7",pe("ਬਿਕਰ ਸਿੰਘ (ਆਜ਼ਾਦ)","Bikar Singh (IND)")],["8",pe("ਪਰਮਜੀਤ ਕੌਰ (ਆਜ਼ਾਦ)","Paramjeet Kaur (IND)")],
  ["9",pe("ਹਰਦੀਪ ਸਿੰਘ (ਬਸਪਾ ਅੰਬੇਡਕਰ)","Hardeep Singh (BSP Ambedkar)")],["10",pe("ਗਗਨਦੀਪ ਸਿੰਘ ਏ.ਆਰ. (ਪੀ.ਐਲ.ਸੀ.)","Gagandeep Singh A.R. (PLC)")],["11",pe("ਹਰਪਾਲ ਸਿੰਘ (ਆਜ਼ਾਦ)","Harpal Singh (IND)")],
  ["12",pe("ਧਰਮਿੰਦਰ ਸਿੰਘ (ਸਾਂਝੀ ਵਿਰਾਸਤ ਪਾਰਟੀ)","Dharminder Singh (Sanjhi Virasat Party)")],["6",pe("ਇਹਨਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ (NOTA)","NOTA")]];
const V22_TAIL=[["13",pe("ਵੋਟ ਨਹੀਂ ਪਾਈ","Did not vote")]];
const V24=[["1",pe("ਅੰਮ੍ਰਿਤਪਾਲ ਸਿੰਘ (ਆਜ਼ਾਦ)","Amritpal Singh (IND)")],["2",pe("ਕੁਲਬੀਰ ਸਿੰਘ ਜ਼ੀਰਾ (ਕਾਂਗਰਸ)","Kulbir Singh Zira (INC)")],["3",pe("ਲਾਲਜੀਤ ਸਿੰਘ ਭੁੱਲਰ (ਆਪ)","Laljit Singh Bhullar (AAP)")],
  ["4",pe("ਵਿਰਸਾ ਸਿੰਘ ਵਲਟੋਹਾ (ਅਕਾਲੀ ਦਲ)","Virsa Singh Valtoha (SAD)")],["5",pe("ਮਨਜੀਤ ਸਿੰਘ ਮੰਨਾ (ਭਾਜਪਾ)","Manjit Singh Manna (BJP)")],["6",pe("ਪਰਮਜੀਤ ਸਿੰਘ (ਆਜ਼ਾਦ)","Paramjit Singh (IND)")],
  ["7",pe("ਹੋਰ","Others")],["8",pe("ਇਹਨਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ","NOTA")],["9",pe("ਵੋਟ ਨਹੀਂ ਪਾਈ","Did not vote")]];
const IMAGE=[["1",pe("ਬਹੁਤ ਅੱਛੀ","Very good")],["2",pe("ਅੱਛੀ","Good")],["3",pe("ਖ਼ਰਾਬ","Poor")],["4",pe("ਬਹੁਤ ਖ਼ਰਾਬ","Very poor")]];
// For the dashboard: 2022 vote (Q11) → party, to compare with the past-vote quotas of the sample plan.
const PAST_PARTY={"1":"AAP","2":"INC","3":"SAD","4":"Others","5":"Others","7":"Others","8":"Others","9":"Others","10":"Others","11":"Others","12":"Others","6":"Others"};

function buildQuestions(rotate=true){
  const AREAS=window.AREAS||[];
  const sh=rotate?shuffle:(x=>x.slice());
  const mla=[...sh(MLA_NAMED),...MLA_TAIL],v22=[...sh(V22_NAMED.slice(0,-1)),V22_NAMED[V22_NAMED.length-1],...V22_TAIL];
  const Q=[
    {id:"Q2a",label:"Village / area",sec:"ਪਿੰਡ · Village",type:"select",options:AREAS.map(a=>[a.area,a.area+(a.pa?" · "+a.pa:"")+" ("+a.region+")"]),
      text:"ਤੁਸੀਂ ਕਿਹੜੇ ਪਿੰਡ ਵਿੱਚ ਹੋ? (ਸਰਵੇਖਣਕਰਤਾ ਭਰੇ) / Which village are you in? (filled by interviewer)",note:"ਸਟਾਪ ਤੋਂ ਸ਼ੁਰੂ ਕੀਤਾ ਹੈ ਤਾਂ ਪਹਿਲਾਂ ਹੀ ਚੁਣਿਆ ਹੈ। ਜਾਂਚ ਕੇ ਅੱਗੇ ਵਧੋ। / Already filled when started from a stop."},
    {id:"Q1a",label:"Voter of Jandiala (SC) AC with Punjab voter ID",sec:"ਯੋਗਤਾ · Eligibility",type:"single",options:YN,screenOut:v=>v!=="1",
      text:"ਕੀ ਤੁਸੀਂ ਜੰਡਿਆਲਾ (ਰਾਖਵੀਂ) ਵਿਧਾਨ ਸਭਾ ਦੇ ਵੋਟਰ ਹੋ? ਕੀ ਤੁਹਾਡੇ ਕੋਲ ਪੰਜਾਬ ਦਾ ਵੋਟਰ ID ਕਾਰਡ ਹੈ? / Are you a voter of Jandiala (SC) AC? Do you hold a Punjab Voter ID card?",note:"ਨਹੀਂ = ਇੰਟਰਵਿਊ ਖ਼ਤਮ। / No = interview ends."},
    {id:"Q1b",label:"Votes in this locality / village",sec:"ਯੋਗਤਾ · Eligibility",type:"single",options:YN,
      text:"ਕੀ ਤੁਸੀਂ ਇਸ ਇਲਾਕੇ/ਪਿੰਡ ਵਿੱਚ ਵੋਟ ਪਾਉਂਦੇ ਹੋ ਜਾਂ ਨਹੀਂ? / Do you vote in this locality/village, or not?"},
    {id:"Q2n",label:"Respondent first name",sec:"ਜਾਣਕਾਰੀ · Profile",type:"text",noCS:true,text:"ਤੁਹਾਡਾ ਨਾਂ ਕੀ ਹੈ? / What is your first name?"},
    {id:"Q2b",label:"Gender",sec:"ਜਾਣਕਾਰੀ · Profile",type:"single",options:[["M",pe("ਪੁਰਖ","Male")],["F",pe("ਇਸਤਰੀ","Female")],["O",pe("ਹੋਰ","Other")]],
      text:"ਉੱਤਰਦਾਤਾ ਦਾ ਲਿੰਗ ਭਰੋ / Record respondent's gender",note:"ਦੇਖ ਕੇ ਭਰੋ। / Record by observation."},
    {id:"Q2c",label:"Age (completed years)",sec:"ਜਾਣਕਾਰੀ · Profile",type:"number",min:10,max:110,screenOut:v=>+v<18,
      text:"ਤੁਹਾਡੀ ਉਮਰ ਕਿੰਨੀ ਹੈ? / What is your age?",note:"18 ਤੋਂ ਘੱਟ = ਇੰਟਰਵਿਊ ਖ਼ਤਮ। / Under 18 ends the interview."},
    {id:"Q2m",label:"Mobile number",sec:"ਜਾਣਕਾਰੀ · Profile",type:"tel",optional:true,text:"ਆਪਣਾ ਮੋਬਾਈਲ ਨੰਬਰ ਦੱਸੋ / Please share your mobile number",
      note:"ਮਰਜ਼ੀ ਨਾਲ। 10 ਅੰਕ, ਦੁਹਰਾ ਕੇ ਪੱਕਾ ਕਰੋ। ਜਾਂਚ ਲਈ ਕਾਲ ਆ ਸਕਦੀ ਹੈ। / Optional, 10 digits. Used for back-check calls."},
    {id:"Q3",label:"Religion",sec:"ਜਾਣਕਾਰੀ · Profile",type:"single",options:RELIGION,text:"ਤੁਸੀਂ ਕਿਸ ਧਰਮ ਦਾ ਪਾਲਣ ਕਰਦੇ ਹੋ? / Which religion do you follow?"},
    {id:"Q4",label:"Caste category",sec:"ਜਾਣਕਾਰੀ · Profile",type:"single",optional:true,options:CATEGORY,text:"ਤੁਸੀਂ ਕਿਸ ਜਾਤੀ-ਵਰਗ ਦੇ ਹੋ? / Which caste-category do you belong to?",note:"ਮਰਜ਼ੀ ਨਾਲ — ਨਾ ਦੱਸਣ ਤਾਂ ਖ਼ਾਲੀ ਛੱਡ ਕੇ ਅੱਗੇ। / Optional."},
    {id:"Q5",label:"Caste / sub-caste",sec:"ਜਾਣਕਾਰੀ · Profile",type:"select",optional:true,options:CASTE,text:"ਤੁਸੀਂ ਕਿਸ ਜਾਤੀ ਦੇ ਹੋ? / Which specific sub-caste do you belong to?",note:"ਮਰਜ਼ੀ ਨਾਲ। / Optional."},
    {id:"Q6",label:"Occupation",sec:"ਜਾਣਕਾਰੀ · Profile",type:"single",optional:true,options:OCC,text:"ਤੁਸੀਂ ਕਿਹੜਾ ਕਿੱਤਾ ਕਰਦੇ ਹੋ? / What is your occupation?",note:"ਮਰਜ਼ੀ ਨਾਲ। / Optional."},
    {id:"Q7",label:"Biggest issues (up to 3)",sec:"ਮੁੱਦੇ · Issues",type:"multi",max:3,options:ISSUES,
      text:"ਤੁਹਾਡੇ ਹਲਕੇ ਵਿੱਚ ਲੋਕਾਂ ਨੂੰ ਦਰਪੇਸ਼ ਸਭ ਤੋਂ ਵੱਡੀਆਂ ਸਮੱਸਿਆਵਾਂ ਕਿਹੜੀਆਂ ਹਨ? (ਵੱਧ ਤੋਂ ਵੱਧ 3) / What are the biggest issues facing people in your constituency? (up to 3)"},
    {id:"Q8",label:"How serious is the drug problem",sec:"ਮੁੱਦੇ · Issues",type:"single",options:DRUGS,
      text:"ਤੁਹਾਡੇ ਖ਼ਿਆਲ ਵਿੱਚ ਤੁਹਾਡੇ ਇਲਾਕੇ (ਜੰਡਿਆਲਾ) ਵਿੱਚ ਨਸ਼ਿਆਂ ਦੀ ਸਮੱਸਿਆ ਕਿੰਨੀ ਗੰਭੀਰ ਹੈ? / In your opinion, how serious is the drug problem in your area (Jandiala)?"},
    {id:"Q9",label:"Preferred MLA",sec:"ਵਿਧਾਇਕ · MLA",type:"single",options:mla,
      text:"ਤੁਸੀਂ ਆਪਣੇ ਵਿਧਾਨ ਸਭਾ ਹਲਕੇ ਵਿੱਚ ਕਿਸ ਨੂੰ ਵਿਧਾਇਕ ਦੇ ਰੂਪ ਵਿੱਚ ਦੇਖਣਾ ਚਾਹੁੰਦੇ ਹੋ? / Who would you like to see as MLA from your constituency?",note:"ਨਾਂ ਟੈਬਲੇਟ ਨੇ ਬੇਤਰਤੀਬ ਕ੍ਰਮ ਵਿੱਚ ਰੱਖੇ ਹਨ। / Names are in random order."},
    {id:"Q9b",label:"Preferred MLA, name and party (only if Q9 = anyone else)",sec:"ਵਿਧਾਇਕ · MLA",type:"text",noCS:true,show:a=>a.Q9==="20",
      text:"ਤੁਸੀਂ ਕਿਸ ਨੂੰ ਵਿਧਾਇਕ ਦੇ ਰੂਪ ਵਿੱਚ ਦੇਖਣਾ ਚਾਹੁੰਦੇ ਹੋ? ਨਾਂ ਅਤੇ ਪਾਰਟੀ ਦੱਸੋ / Whom would you like to see as MLA? Please tell the name and party",note:"ਨਾਂ ਅਤੇ ਪਾਰਟੀ ਦੋਵੇਂ ਲਿਖੋ / Write both name and party"},
    {id:"Q10",label:"Party vote if election today",sec:"ਵੋਟ · Vote",type:"single",options:VOTE,
      text:"ਜੇ ਅੱਜ ਪੰਜਾਬ ਵਿੱਚ ਵਿਧਾਨ ਸਭਾ ਚੋਣ ਹੋਵੇ ਤਾਂ ਤੁਸੀਂ ਕਿਸ ਪਾਰਟੀ ਜਾਂ ਆਜ਼ਾਦ ਉਮੀਦਵਾਰ ਨੂੰ ਵੋਟ ਦਿਓਗੇ? / If Punjab assembly elections were held today, which party or independent candidate would you vote for?"},
    {id:"Q11",label:"Vote 2022 Vidhan Sabha",sec:"ਵੋਟ · Vote",type:"single",options:v22,text:"2022 ਵਿੱਚ ਤੁਸੀਂ ਕਿਸ ਪ੍ਰਤਿਆਸ਼ੀ ਨੂੰ ਵੋਟ ਦਿੱਤੀ ਸੀ? / Which candidate did you vote for in 2022?",note:"ਨਾਂ ਬੇਤਰਤੀਬ ਕ੍ਰਮ ਵਿੱਚ ਹਨ। / Names are in random order."},
    {id:"Q12",label:"Vote 2024 Lok Sabha",sec:"ਵੋਟ · Vote",type:"single",options:V24,text:"2024 ਵਿੱਚ ਤੁਸੀਂ ਕਿਸ ਪ੍ਰਤਿਆਸ਼ੀ ਨੂੰ ਵੋਟ ਦਿੱਤੀ ਸੀ? / Which candidate did you vote for in 2024?"},
    {id:"Q13",label:"Knows MLA Harbhajan Singh E.T.O.",sec:"ਵਿਧਾਇਕ · MLA",type:"single",options:YN,text:"ਕੀ ਤੁਸੀਂ ਆਪਣੇ ਵਰਤਮਾਨ ਵਿਧਾਇਕ ਹਰਭਜਨ ਸਿੰਘ ਈ.ਟੀ.ਓ. ਨੂੰ ਜਾਣਦੇ ਹੋ? / Do you know your current MLA Harbhajan Singh E.T.O.?"},
    {id:"Q14",label:"Image of current MLA",sec:"ਵਿਧਾਇਕ · MLA",type:"single",options:IMAGE,text:"ਤੁਹਾਡੇ ਵਰਤਮਾਨ ਵਿਧਾਇਕ ਹਰਭਜਨ ਸਿੰਘ ਈ.ਟੀ.ਓ. ਦੀ ਛਵੀ ਕਿਵੇਂ ਹੈ? / How is the image of your current MLA?"},
    {id:"Q15",label:"Satisfaction with MLA's availability",sec:"ਵਿਧਾਇਕ · MLA",type:"single",options:IMAGE,text:"ਤੁਸੀਂ ਆਪਣੇ ਵਿਧਾਇਕ ਦੀ ਉਪਲਬਧਤਾ ਤੋਂ ਕਿੰਨੇ ਸੰਤੁਸ਼ਟ ਹੋ? / How satisfied are you with your MLA's availability?"}
  ];
  return {Q,order:{Q9:mla.map(x=>x[0]),Q11:v22.map(x=>x[0])}};
}
function fullOptions(q,a){const base=(a&&q.optionsFn)?q.optionsFn(a):q.options;return base?base.slice():[]}
window.QUESTIONNAIRE={buildQuestions,fullOptions,CS:[],ALLOW_CS:false,P:VOTE,P_PICK:VOTE,P_OTHER:"7",short,plain,prefName:()=>null,PAST_PARTY};
})();
