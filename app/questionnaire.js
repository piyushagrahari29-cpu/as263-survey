// =====================================================================
// QUESTIONNAIRE — Allahabad South (AC 263), Vidhan Sabha 2027
// Source: "मतदाता सर्वे प्रश्नावली (CAPI)", 7 Dec 2026.
// Changes vs PDF on request: Q14 removed (14b occupation, 14c news dropped);
// 14a caste moved to the profile as Q2d; new Q2e caste category.
// Shared by the field app and the control room.
//
// Option format: [code, label, extra]
//   extra "text"  → interviewer writes a name / verbatim
//   extra "party" → interviewer picks a party from List P
// =====================================================================
window.LISTS = {
  areas: [["KAR","करेली (Kareli)"],["BAZ","बाज़ार (Bazaar)"],["NAI","नैनी (Naini)"]],

  // Localities / mohallas of AC 263 (as supplied 7 Dec). "अन्य" lets the interviewer write one that isn't listed.
  localities: ["गुरू तेगबहादुर नगर","मोहत्सिमगंज","दरियाबाद भाग १","महेवा","शम्स नगर","मुठठीगंज","करैलाबाग","काजीपुर","मीरापुर","मालवीय नगर",
    "चक भटाई","मलाकराज","कृष्णा नगर","शाहगंज गढीसराय","तुलसीपुर","चक रधुनाथ","नई बस्ती","अतरसुइया","चौखण्डी","काशीराज नगर",
    "नैनी दादरी","सदियापुर","जहांगीराबाद","आजाद स्क्वायर","चक दोंदी","नारायण सिंह नगर","दायराशाह","सिविल लाइन","अरैल","चौक गंगादास","दरियाबाद भाग द्वितीय"],

  // Caste options for Q2d as explicit [code, label]. CODES ARE FIXED — never change a code once fieldwork starts
  // (codes are stored in the data). To retire an option, remove its row here; to add one, give it a new unused code.
  // Display order is grouped by bloc for the surveyor. Retired Muslim sub-caste codes 18–21 (अंसारी/कुरैशी/शेख/पठान)
  // are intentionally not shown — Muslims are now one option (code 22, मुस्लिम) — but old data keeps those codes.
  casteList: [
    ["1","ब्राह्मण"],["2","ठाकुर/क्षत्रिय"],["3","कायस्थ"],
    ["4","केसरवानी"],["5","अग्रहरि"],["6","वैश्य/बनिया – अन्य"],
    ["24","खत्री/पंजाबी"],["25","भूमिहार"],["26","बंगाली"],
    ["7","यादव"],["8","कुर्मी/पटेल"],["9","मौर्य/कुशवाहा"],["10","निषाद/केवट/मल्लाह"],
    ["11","पाल/गड़रिया"],["12","प्रजापति"],["27","सोनार"],["13","अन्य पिछड़ी (हिंदू)"],
    ["14","जाटव/चमार"],["15","पासी"],["16","धोबी"],["17","अन्य अनुसूचित जाति"],
    ["22","मुस्लिम"],
    ["23","ईसाई/सिख/अन्य"],
  ],

  // Fill before fieldwork (PDF leaves these open). Empty = shown as a [bracket] placeholder.
  scenario: { Q12e_party:"" }
};

(function(){
const L=window.LISTS;
const CS=[["98","कह नहीं सकते (Can't say)"],["99","बताना नहीं चाहते (Prefer not to say)"]]; // kept only to read old test data
const ALLOW_CS=false; // 7 Dec: "Can't say / Prefer not to say" removed from every question
const YN=[["1","हाँ (Yes)"],["2","नहीं (No)"]];
// List P — used in every forward-looking party question (Q5, Q7, Q8, Q12 scenarios, "anyone from a party").
// Label format: [[icon]] = election-symbol drawing in sym/; line 1 Hindi, line 2 English.
// NDA constituents in UP as reported Dec 2026: BJP, Apna Dal (Sonelal), RLD, NISHAD Party, SBSP.
// 8 Dec: ASP (Kanshi Ram) and AIMIM in alliance → one option (code 4). Code 5 retired.
const P=[
  ["1","[[lotus]]राष्ट्रीय जनतांत्रिक गठबंधन (NDA): भाजपा, अपना दल (सोनेलाल), राष्ट्रीय लोक दल, निषाद पार्टी, सुभासपा\nNational Democratic Alliance: BJP, Apna Dal (Sonelal), RLD, NISHAD Party, SBSP · चिह्न: कमल / Symbol: Lotus"],
  ["2","[[cycle]][[hand]]इंडिया गठबंधन (INDIA): समाजवादी पार्टी + कांग्रेस\nINDIA alliance: Samajwadi Party + Indian National Congress · चिह्न: साइकिल, हाथ / Symbol: Cycle, Hand"],
  ["3","[[elephant]]बहुजन समाज पार्टी (BSP)\nBahujan Samaj Party · चिह्न: हाथी / Symbol: Elephant"],
  ["4","[[kettle]][[kite]]आसपा (कांशी राम) + एआईएमआईएम गठबंधन (ASP-KR + AIMIM)\nAazad Samaj Party (Kanshi Ram) + All India Majlis-e-Ittehadul Muslimeen · चिह्न: केतली, पतंग / Symbol: Kettle, Kite"],
  ["6","[[person]]निर्दलीय (Independent) — नाम लिखें","text"],
  ["7","[[nota]]नोटा: इनमें से कोई नहीं (NOTA)\nNone of the Above"],
  ["8","अभी तय नहीं (Undecided)"],
  ["9","अन्य (Other) — नाम लिखें","text"]];
const P_PICK=P.filter(x=>["1","2","3","4","9"].includes(x[0])); // parties a respondent can mean by "anyone from [party]"
const P_OTHER="9";
const C=[["1","नंद गोपाल गुप्ता 'नंदी'"],["2","अभिलाषा गुप्ता"],["3","गणेश केसरवानी"],["4","शशांक त्रिपाठी"],["5","विदुप अग्रहरि"],
         ["9","नीरज त्रिपाठी (भाजपा)"],["10","रईस चंद्र शुक्ला (भाजपा)"],["11","योगेश शुक्ला (भाजपा)"],["12","डॉ. कीर्तिका अग्रवाल (भाजपा)"],["13","अवधेश चंद्र गुप्ता (भाजपा)"],
         ["14","हाजी परवेज़ अहमद टंकी (सपा)"],["15","बब्बन दूबे (सपा)"],["16","मोहम्मद शरीक (सपा)"],["17","संदीप गुप्ता अग्रहरि (सपा)"],["18","मोहम्मद तहज़ीब अली (सपा)"],
         ["19","एडवोकेट तारिक अनवर अंसारी (सपा)"],["20","विजय मिश्रा (कांग्रेस)"],["21","समीर प्रताप सिंह (कांग्रेस)"],["22","देवेन्द्र मिश्र नगरहा (बसपा)"],["23","हाजी सलामत उल्लाह (एआईएमआईएम)"],
         ["6","[पार्टी] का कोई भी (Anyone from a party) — पार्टी चुनें","party"],["7","अन्य (Other) — नाम लिखें","text"],["8","कोई नहीं (None)"]];
const ISSUES=[["1","महंगाई (Price rise)"],["2","बेरोज़गारी (Unemployment)"],["3","सड़क/गलियाँ (Roads)"],["4","पीने का पानी (Drinking water)"],["5","नाली/जलभराव (Drainage)"],["6","सफ़ाई/कूड़ा (Sanitation)"],["7","बिजली (Electricity)"],
         ["8","ट्रैफ़िक/जाम (Traffic)"],["9","कानून-व्यवस्था/सुरक्षा (Law and order)"],["10","स्वास्थ्य सेवाएँ (Health)"],["11","शिक्षा/स्कूल (Education)"],["12","भ्रष्टाचार (Corruption)"],["13","आवास/पट्टा (Housing)"],
         ["14","व्यापार में मंदी (Business slowdown)"],["16","सरकारी भर्ती (Government recruitment)"],["17","हाउस टैक्स ओटीएस (House tax OTS)"],["15","अन्य (Other) — शब्दशः लिखें","text"],["97","कोई समस्या नहीं (No problem)"]];
const SAT=[["1","बहुत संतुष्ट (Very satisfied)"],["2","कुछ हद तक संतुष्ट (Somewhat satisfied)"],["3","कुछ हद तक असंतुष्ट (Somewhat dissatisfied)"],["4","बहुत असंतुष्ट (Very dissatisfied)"]];
// Past vote (Q13b/d): parties as they contested in 2022 and 2024, with symbols. Codes unchanged.
const PASTV=[["1","[[lotus]]भारतीय जनता पार्टी (BJP)\nBharatiya Janata Party · चिह्न: कमल / Symbol: Lotus"],["2","[[cycle]]समाजवादी पार्टी (SP)\nSamajwadi Party · चिह्न: साइकिल / Symbol: Cycle"],
  ["3","[[hand]]भारतीय राष्ट्रीय कांग्रेस (INC)\nIndian National Congress · चिह्न: हाथ / Symbol: Hand"],["4","[[elephant]]बहुजन समाज पार्टी (BSP)\nBahujan Samaj Party · चिह्न: हाथी / Symbol: Elephant"],
  ["5","[[kite]]ऑल इंडिया मजलिस-ए-इत्तेहादुल मुस्लिमीन (AIMIM)\nAll India Majlis-e-Ittehadul Muslimeen · चिह्न: पतंग / Symbol: Kite"],["6","[[kettle]]आज़ाद समाज पार्टी (कांशी राम) (ASP-KR)\nAazad Samaj Party (Kanshi Ram)"],
  ["8","अन्य (Other) — नाम लिखें","text"],["9","[[nota]]नोटा: इनमें से कोई नहीं (NOTA)\nNone of the Above"],["96","याद नहीं (Don't remember)"],["97","वोट नहीं डाला (Did not vote)"]];
const VOTED=[["1","हाँ (Yes)"],["2","नहीं (No)"],["3","याद नहीं (Don't remember)"]];
const MLA="नंद गोपाल गुप्ता 'नंदी'";
const opts=a=>a.map((x,i)=>[String(i+1),x]);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fill=(k,fallback)=>L.scenario[k]||fallback;
const ICON=/\[\[(\w+)\]\]/g;
const short=l=>String(l).replace(ICON,"").split("\n")[0].split(" — ")[0].split(" · ")[0].trim();
const plain=l=>String(l).replace(ICON,"").replace(/\n/g," · ");

// Name of the respondent's preferred MLA (Q6, or Q6b when Q6 = "anyone from a party"). Null = skip Q12a.
function prefName(a){
  const pick=(id,v)=>{if(!v||["8","98","99"].includes(v))return null;if(v==="7")return a[id+"_t7"]||null;const o=C.find(x=>x[0]===v);return o?short(o[1]):null};
  if(a.Q6==="6")return pick("Q6b",a.Q6b);
  return pick("Q6",a.Q6);
}

function buildQuestions(rotate=true){
  const sh=rotate?shuffle:(x=>x.slice());
  const scenOpts=named=>[["0",named],...P];
  const q9=sh([["Q9a","प्रधानमंत्री नरेंद्र मोदी"],["Q9b","मुख्यमंत्री योगी आदित्यनाथ"],["Q9c","आपके सांसद उज्ज्वल रमण सिंह (इलाहाबाद लोकसभा)"]]);
  // 7 Dec: reframed as satisfaction items, all on the same 4-point satisfaction scale.
  const q10c=sh([
    ["Q10c_i","“विधायक की छवि से आप कितने संतुष्ट हैं?”"],
    ["Q10c_ii","“ज़रूरत पड़ने पर विधायक से मिल पाने (उनकी उपलब्धता) से आप कितने संतुष्ट हैं?”"],
    ["Q10c_iii","“इलाके में उनके कराए विकास कार्यों से आप कितने संतुष्ट हैं?”"],
    ["Q10c_iv","“उनके प्रदेश सरकार में मंत्री होने से इलाके को मिले फ़ायदे से आप कितने संतुष्ट हैं?”"]
  ]);
  const sc=(id,label,text,named)=>({id,label,sec:"च · अगर मुक़ाबला बदले",type:"single",cs:true,text,options:scenOpts(named),
    note:"खुलकर पूछें। उत्तरदाता स्थिति वाले व्यक्ति का नाम ले तो कोड 0 चुनें, पार्टी नहीं।"});
  const pool=[
    sc("Q12e","Scenario: own-caste candidate",`“अगर आपकी अपनी जाति का कोई उम्मीदवार ${fill("Q12e_party","[पार्टी / निर्दलीय]")} के रूप में इस सीट से चुनाव लड़े, तो आप किसे वोट देंगे?”`,"अपनी जाति का उम्मीदवार"),
    {...sc("Q12f","Scenario: Shashank Tripathi independent (only if chosen in Q6)","“अगर शशांक त्रिपाठी निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”","शशांक त्रिपाठी (निर्दलीय)"),show:a=>a.Q6==="4"},
    {...sc("Q12g","Scenario: Ganesh Kesarwani independent (only if chosen in Q6)","“अगर प्रयागराज के महापौर गणेश केसरवानी निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”","गणेश केसरवानी (निर्दलीय)"),show:a=>a.Q6==="3"},
    {...sc("Q12h","Scenario: Vidup Agrahari independent (only if chosen in Q6)","“अगर विदुप अग्रहरि निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”","विदुप अग्रहरि (निर्दलीय)"),show:a=>a.Q6==="5"},
    {...sc("Q12i","Scenario: Vidup Agrahari on SP ticket (only if chosen in Q6)","“अगर विदुप अग्रहरि समाजवादी पार्टी से चुनाव लड़ें, तो आप किसे वोट देंगे?”","विदुप अग्रहरि (सपा)"),show:a=>a.Q6==="5"},
    {...sc("Q12j","Scenario: SP and Congress contest separately","“अगर सपा और कांग्रेस का गठबंधन न हो और दोनों अलग-अलग उम्मीदवार उतारें, तो आप किसे वोट देंगे?”",""),
      options:[P[0],["21","[[cycle]]समाजवादी पार्टी (SP)\nSamajwadi Party · चिह्न: साइकिल / Symbol: Cycle"],["22","[[hand]]भारतीय राष्ट्रीय कांग्रेस (INC)\nIndian National Congress · चिह्न: हाथ / Symbol: Hand"],...P.slice(2)],
      note:"खुलकर पूछें। इस स्थिति में सपा (21) और कांग्रेस (22) अलग-अलग हैं।"},
    {...sc("Q12k","Scenario: AIMIM strong Muslim candidate (only to Muslim respondents)","“अगर एआईएमआईएम से कोई मज़बूत मुस्लिम प्रत्याशी चुनाव लड़े, तो आप किसे वोट देंगे?”","एआईएमआईएम का मज़बूत मुस्लिम प्रत्याशी"),show:a=>["18","19","20","21","22"].includes(a.Q2d)}
  ];
  const picked=pool; // scenarios shown by their own conditions (candidate picked in Q6 / Muslim), no random rotation

  const Q=[
    // ---------- क · Eligibility and profile ----------
    {id:"Q1a",label:"Lives in Allahabad South",sec:"क · पात्रता",type:"single",options:YN,screenOut:v=>v!=="1",
      text:"“क्या आप इसी इलाके, यानी इलाहाबाद दक्षिण विधानसभा क्षेत्र में रहते हैं?”",
      note:"पहले नमस्ते कहें। पूरा परिचय और सहमति (S1) मतदाता होने की पुष्टि के बाद।"},
    {id:"Q1b",label:"On the voter list here",sec:"क · पात्रता",type:"single",options:YN,
      text:"“क्या आपका नाम यहाँ की वोटर लिस्ट में है?”",note:"नहीं = अगले सवाल में कारण पूछें, फिर इंटरव्यू समाप्त।"},
    {id:"Q1c",label:"Why not on the voter list",sec:"क · पात्रता",type:"single",cs:true,show:a=>a.Q1b==="2",screenOut:()=>true,
      text:"“आपका नाम वोटर लिस्ट में क्यों नहीं है?”",
      note:"खुलकर पूछें और सबसे मुख्य कारण कोड करें। इसके बाद इंटरव्यू समाप्त होगा।",
      options:[["1","SIR में नाम कट गया / हटा दिया गया"],["2","SIR में गणना प्रपत्र (फ़ॉर्म) नहीं भरा या जमा नहीं किया"],["3","SIR में BLO घर नहीं आया / फ़ॉर्म नहीं मिला"],
               ["4","SIR में नोटिस मिला, पर दस्तावेज़ जमा नहीं कर पाए"],["5","SIR के बाद ड्राफ़्ट / अंतिम लिस्ट में नाम नहीं आया, कारण पता नहीं"],
               ["6","नाम किसी दूसरी जगह की वोटर लिस्ट में है"],["7","पता बदला, नाम यहाँ ट्रांसफ़र नहीं हुआ"],["8","फ़ॉर्म 6 जमा किया, अभी नाम नहीं जुड़ा"],
               ["9","कभी वोटर नहीं बने / फ़ॉर्म 6 नहीं भरा"],["10","पक्का नहीं पता कि नाम है या नहीं"],["11","अन्य (Other) — लिखें","text"]]},
    // ---------- Introduction and consent ----------
    {id:"S1",label:"Agrees to interview",sec:"परिचय और सहमति",type:"single",options:YN,screenOut:v=>v!=="1",
      text:"“नमस्ते, मेरा नाम ___ है। मैं ___ (सर्वे एजेंसी) की ओर से आया/आई हूँ। हम इलाहाबाद दक्षिण के लोगों से उनके इलाके और चुनाव के बारे में राय जान रहे हैं। इसमें करीब 15–20 मिनट लगेंगे। आपके जवाब पूरी तरह गोपनीय रहेंगे और आप चाहें तो किसी भी सवाल को छोड़ सकते हैं। काम की जाँच के लिए यह बातचीत रिकॉर्ड की जाएगी। क्या हम बात शुरू करें?”",
      note:"ऊपर लाल REC दिख रहा हो तभी आगे बढ़ें। नहीं = इंटरव्यू समाप्त (रिकॉर्डिंग नहीं रखी जाएगी)।"},
    {id:"Q2n",label:"Respondent name",sec:"क · पात्रता",type:"text",noCS:true,text:"“कृपया अपना नाम बता दीजिए।”",note:"अनिवार्य। पूरा नाम और उपनाम लिखें।"},
    {id:"Q2a",label:"Locality / mohalla",sec:"क · पात्रता",type:"select",options:L.localities.map(l=>[l,l]),text:"इलाका / मोहल्ला",
      note:"मोहल्ले का नाम पूछें और सूची से चुनें। टैबलेट GPS से मिलान करेगा।"},
    {id:"Q2b",label:"Gender",sec:"क · पात्रता",type:"single",options:[["M","पुरुष (Male)"],["F","महिला (Female)"],["O","अन्य (Other)"]],text:"लिंग",
      note:"देखकर दर्ज करें, स्पष्ट न हो तभी पूछें।"},
    {id:"Q2c",label:"Age (completed years)",sec:"क · पात्रता",type:"number",min:10,max:110,screenOut:v=>+v<18,
      text:"“आपकी उम्र कितने साल है?”",note:"पूरे सालों में सही उम्र लिखें। 18 से कम हो तो इंटरव्यू समाप्त हो जाएगा।"},
    {id:"Q2d",label:"Caste",sec:"क · पात्रता",type:"select",cs:true,text:"“आपकी जाति क्या है?”",
      note:"खुलकर पूछें और जाति सूची में कोड करें। उपजाति बताएँ तो वही चुनें। धर्म अलग से न पूछें।",
      options:[...L.casteList,["97","अन्य (Other) — लिखें","text"]]},
    {id:"Q2e",label:"Caste category",sec:"क · पात्रता",type:"single",cs:true,text:"“आप किस वर्ग में आते हैं — सामान्य, पिछड़ा वर्ग, अनुसूचित जाति या अनुसूचित जनजाति?”",
      note:"उत्तरदाता जो बताए वही दर्ज करें।",
      options:[["1","सामान्य (General)"],["2","अन्य पिछड़ा वर्ग (OBC)"],["3","अनुसूचित जाति (SC)"],["4","अनुसूचित जनजाति (ST)"]]},
    // ---------- ख · Your area ----------
    {id:"Q3b",label:"Biggest problems of the area (up to 3)",sec:"ख · आपका इलाका",type:"multi",max:3,cs:true,exclusive:["97"],prompt:true,options:ISSUES,
      text:"“आपके इलाके की सबसे बड़ी समस्या क्या है?” … “और कोई?”",note:"इस भाग में किसी पार्टी या नेता का नाम न लें। अधिकतम 3। खुलकर पूछें। उत्तरदाता कुछ न बता पाए तभी 4–5 विकल्प पढ़ें और “सुझाया गया” चिह्नित करें।"},
    // ---------- ग · Vote intention ----------
    {id:"Q4",label:"Likelihood of voting",sec:"ग · वोट का इरादा",type:"single",cs:true,
      options:[["1","ज़रूर जाएँगे"],["2","शायद जाएँगे"],["3","शायद नहीं"],["4","बिल्कुल नहीं"]],
      text:"“अगले विधानसभा चुनाव में आप वोट डालने जाएँगे, इसकी कितनी संभावना है?”"},
    {id:"Q5",label:"Party vote if election today",sec:"ग · वोट का इरादा",type:"single",cs:true,secret:true,options:P,
      text:"“अगर आज विधानसभा चुनाव हों, तो आप किस पार्टी को वोट देंगे?”",
      note:"खुलकर पूछें। उत्तरदाता झिझके या आसपास लोग हों तो कहें: “आप चाहें तो खुद टैबलेट पर चुन सकते हैं, मैं नहीं देखूँगा/देखूँगी।” फिर “गुप्त मतपत्र” बटन दबाकर टैबलेट उन्हें दें।"},
    // ---------- छ · Past vote ----------
    {id:"Q6",label:"Preferred MLA for this seat",sec:"ग · वोट का इरादा",type:"single",cs:true,options:C,
      text:"“आप इस सीट से किसे विधायक के रूप में देखना चाहते हैं?”",note:"खुलकर पूछें। सूची में न मिले तो नाम लिखें। “पार्टी का कोई भी” हो तो कोड 6 और पार्टी चुनें।"},
    {id:"Q6b",label:"Preferred MLA within the chosen party",sec:"ग · वोट का इरादा",type:"single",cs:true,show:a=>a.Q6==="6",options:C.filter(x=>x[0]!=="6"),
      text:"“उस पार्टी में से आप किसे विधायक देखना चाहेंगे?”"},
    {id:"Q7",label:"Who will win this seat (expectation)",sec:"ग · वोट का इरादा",type:"single",cs:true,
      options:[...P.filter(x=>!["7","8"].includes(x[0])).map(([k,l,e])=>["P"+k,"पार्टी: "+l,e]),...C.filter(x=>!["6","8"].includes(x[0])).map(([k,l,e])=>["C"+k,"उम्मीदवार: "+l,e])],
      text:"“आपके हिसाब से इस बार इलाहाबाद दक्षिण सीट से कौन जीतेगा?”",note:"यहाँ उनकी पसंद नहीं, उनका अनुमान पूछा जा रहा है। पार्टी या उम्मीदवार, जो भी बताएँ।"},
    {id:"Q8",label:"Who will form UP government in 2027",sec:"ग · वोट का इरादा",type:"single",cs:true,
      options:P.filter(x=>["1","2","3","4","9"].includes(x[0])),
      text:"“आपके हिसाब से 2027 में उत्तर प्रदेश में किसकी सरकार बनेगी?”",note:"खुलकर पूछें। नेता का नाम आए (जैसे योगी, अखिलेश) तो उसकी पार्टी में कोड करें।"},
    // 7 Dec: "did you vote?" filters (Q13a, Q13c) removed — party asked directly, with "did not vote" as an option.
    {id:"Q13b",label:"Party voted 2022 Vidhan Sabha",sec:"छ · पिछला वोट",type:"single",options:PASTV,
      text:"“2022 के विधानसभा चुनाव में आपने किसे वोट दिया था?”",
      note:"खुलकर पूछें। वोट नहीं डाला हो तो कोड 97।"},
    {id:"Q13b_g",label:"2022 vote, best guess",sec:"छ · पिछला वोट",type:"single",show:a=>a.Q13b==="96",options:PASTV.filter(x=>!["96","97"].includes(x[0])),
      text:"“सबसे ज़्यादा संभावना किस पार्टी की है?”",note:"अनुमान — अलग खाने में दर्ज होगा।"},
    {id:"Q13d",label:"Party voted 2024 Lok Sabha",sec:"छ · पिछला वोट",type:"single",options:PASTV,
      text:"“और 2024 के लोकसभा चुनाव में आपने किस पार्टी को वोट दिया था?”",note:"खुलकर पूछें। वोट नहीं डाला हो तो कोड 97।"},
    {id:"Q13d_g",label:"2024 vote, best guess",sec:"छ · पिछला वोट",type:"single",show:a=>a.Q13d==="96",options:PASTV.filter(x=>!["96","97"].includes(x[0])),
      text:"“सबसे ज़्यादा संभावना किस पार्टी की है?”",note:"अनुमान — अलग खाने में दर्ज होगा।"},
    // ---------- घ · Leaders and MLA ----------
    {id:"Q9",label:"Satisfaction with leaders",sec:"घ · नेता और विधायक",type:"grid",items:q9,scale:SAT,
      text:"“मैं कुछ नेताओं के नाम लूँगा/लूँगी। बताइए कि आप उनके काम से कितने संतुष्ट हैं: बहुत संतुष्ट, कुछ हद तक संतुष्ट, कुछ हद तक असंतुष्ट, या बहुत असंतुष्ट?”",
      note:"क्रम टैबलेट ने बदल दिया है। हर नेता के बाद पैमाना दोबारा पढ़ें।"},
    {id:"Q10a",label:"Knows MLA's name",sec:"घ · नेता और विधायक",type:"single",options:[["1","सही नाम बताया (नंद गोपाल गुप्ता 'नंदी')"],["2","नहीं (No / other name)"]],
      text:"“क्या आप अपने विधायक का नाम जानते हैं?”",note:"कोई संकेत न दें। कोई और नाम बताए तो भी 2 कोड करें।"},
    {id:"Q10b",label:"Satisfaction with MLA",sec:"घ · नेता और विधायक",type:"single",cs:true,options:SAT,
      text:`“आप अपने विधायक ${MLA} के काम से कितने संतुष्ट हैं?”`,
      noteFn:a=>a.Q10a==="2"?`पहले कहें: “आपके विधायक ${MLA} हैं।”`:""},
    {id:"Q10c",label:"Satisfaction with MLA on four aspects",sec:"घ · नेता और विधायक",type:"grid",items:q10c,scale:SAT,
      text:`“अब मैं विधायक ${MLA} के काम के कुछ पहलू बताऊँगा/बताऊँगी। हर पहलू के लिए बताइए कि आप कितने संतुष्ट हैं: बहुत संतुष्ट, कुछ हद तक संतुष्ट, कुछ हद तक असंतुष्ट, या बहुत असंतुष्ट?”`,
      note:"क्रम टैबलेट ने बदल दिया है। हर पहलू के बाद पैमाना दोबारा पढ़ें।"},
    // ---------- च · Scenarios ----------
    {id:"Q12a",label:"Scenario: preferred MLA (Q6) as independent — only for candidates without their own scenario",sec:"च · अगर मुक़ाबला बदले",type:"single",cs:true,show:a=>!!prefName(a)&&!["1","2","3","4","5"].includes(a.Q6),
      text:"“आपने जिन्हें विधायक के रूप में देखना चाहा था, [Q6 का नाम], अगर उन्हें टिकट न मिले और वे निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”",
      textFn:a=>`“आपने जिन्हें विधायक के रूप में देखना चाहा था, ${prefName(a)}, अगर उन्हें टिकट न मिले और वे निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”`,
      optionsFn:a=>scenOpts(`${prefName(a)} (निर्दलीय)`),options:scenOpts("[Q6 का नाम] (निर्दलीय)"),
      note:"पहले एक बार पढ़ें: “अब मैं कुछ ऐसी स्थितियाँ बताऊँगा/बताऊँगी जो चुनाव से पहले बन सकती हैं। हर स्थिति के बाद बताइए कि आप किसे वोट देंगे।” नाम ज़रूर पढ़ें।"},
    {...sc("Q12b","Scenario: Nandi independent (only if chosen in Q6)",`“अगर भाजपा किसी और को टिकट दे और वर्तमान विधायक ${MLA} निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”`,`${MLA} (निर्दलीय)`),show:a=>a.Q6==="1"},
    {...sc("Q12c","Scenario: Abhilasha Gupta independent (only if chosen in Q6)","“अगर अभिलाषा गुप्ता निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”","अभिलाषा गुप्ता (निर्दलीय)"),show:a=>a.Q6==="2"},
    ...picked,
    // ---------- ज · Closing ----------
    {id:"Q15",label:"Consent to re-contact for checking",sec:"ज · समापन",type:"single",options:YN,
      text:"“आपके समय के लिए धन्यवाद। काम की जाँच के लिए क्या हमारी टीम आपसे दोबारा संपर्क कर सकती है?”",note:"नहीं = धन्यवाद कहकर समाप्त करें।"},
    {id:"Q15b",label:"Respondent mobile",sec:"ज · समापन",type:"tel",show:a=>a.Q15==="1",text:"“और आपका मोबाइल नंबर?”",
      note:"अनिवार्य, 10 अंक। नंबर दोहराकर पुष्टि करें।"}
  ];
  return {Q,
    order:{Q9:q9.map(x=>x[0]),Q10c:q10c.map(x=>x[0]),Q12e_k:picked.map(x=>x.id)}};
}

// Options shown for a question (Can't say / Prefer not to say only if ALLOW_CS is switched back on).
function fullOptions(q,a){const base=(a&&q.optionsFn)?q.optionsFn(a):q.options;return base?[...base,...(q.cs&&ALLOW_CS?CS:[])]:[]}

window.QUESTIONNAIRE={buildQuestions,fullOptions,CS,ALLOW_CS,P,P_PICK,P_OTHER,short,plain,prefName};
})();
