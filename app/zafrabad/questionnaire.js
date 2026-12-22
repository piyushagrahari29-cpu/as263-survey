// =====================================================================
// QUESTIONNAIRE — Zafrabad (AC 371), Vidhan Sabha 2027
// Adapted from the AC 263 questionnaire. Same question IDs and the same caste / party codes wherever the
// meaning is the same, so the two surveys can be compared. Shared by the field app and the control room.
// Option format: [code, label, extra]   extra "text" → write a name / verbatim; "party" → pick a party.
// CODES ARE STORED IN THE DATA: once fieldwork starts never re-use or change a code.
// =====================================================================
window.LISTS={
  areas:[["Z1","क्षेत्र 1 — धर्मापुर"],["Z2","क्षेत्र 2 — सिरकोनी / जफराबाद"],["Z3","क्षेत्र 3 — जलालपुर"],["Z4","क्षेत्र 4 — नेवढ़िया"]],
  casteList:[
    ["2","ठाकुर/क्षत्रिय"],["1","ब्राह्मण"],["25","भूमिहार"],["3","कायस्थ"],["6","वैश्य/बनिया"],
    ["7","यादव"],["8","कुर्मी/पटेल"],["9","मौर्य/कुशवाहा"],["28","राजभर"],["10","निषाद/केवट/मल्लाह/बिंद"],["29","चौहान/नोनिया"],
    ["11","पाल/गड़रिया"],["12","प्रजापति/कुम्हार"],["30","विश्वकर्मा/लोहार/बढ़ई"],["27","सोनार"],["32","नाई/सविता"],["13","अन्य पिछड़ी (हिंदू)"],
    ["14","जाटव/रविदास/चमार"],["15","पासी/सरोज"],["31","खटीक/सोनकर"],["16","धोबी/कनौजिया"],["33","मुसहर"],["17","अन्य अनुसूचित जाति"],
    ["22","मुस्लिम"],["23","ईसाई/सिख/अन्य"]]
};
(function(){
const L=window.LISTS;
const CS=[["98","कह नहीं सकते (Can't say)"],["99","बताना नहीं चाहते (Prefer not to say)"]];
const ALLOW_CS=false; // same as AC 263: no "Can't say / Prefer not to say" option
const YN=[["1","हाँ (Yes)"],["2","नहीं (No)"]];
const P=[
  ["1","[[lotus]]राष्ट्रीय जनतांत्रिक गठबंधन (NDA): भाजपा, अपना दल (सोनेलाल), राष्ट्रीय लोक दल, निषाद पार्टी, सुभासपा\nNational Democratic Alliance: BJP, Apna Dal (Sonelal), RLD, NISHAD Party, SBSP · चिह्न: कमल / Symbol: Lotus"],
  ["2","[[cycle]][[hand]]इंडिया गठबंधन (INDIA): समाजवादी पार्टी + कांग्रेस\nINDIA alliance: Samajwadi Party + Indian National Congress · चिह्न: साइकिल, हाथ / Symbol: Cycle, Hand"],
  ["3","[[elephant]]बहुजन समाज पार्टी (BSP)\nBahujan Samaj Party · चिह्न: हाथी / Symbol: Elephant"],
  ["4","[[kettle]][[kite]]आसपा (कांशी राम) + एआईएमआईएम गठबंधन (ASP-KR + AIMIM)\nAazad Samaj Party (Kanshi Ram) + All India Majlis-e-Ittehadul Muslimeen · चिह्न: केतली, पतंग / Symbol: Kettle, Kite"],
  ["6","[[person]]निर्दलीय (Independent) — नाम लिखें","text"],
  ["7","[[nota]]नोटा: इनमें से कोई नहीं (NOTA)\nNone of the Above"],
  ["8","अभी तय नहीं (Undecided)"],
  ["9","अन्य (Other) — नाम लिखें","text"]];
const P_PICK=P.filter(x=>["1","2","3","4","9"].includes(x[0]));
const P_OTHER="9";
// Names for Q6. Codes 6, 7, 8 are reserved (any from a party / other / none); give a new name a new code (14, 15, …).
const HARENDRA="डॉ. हरेंद्र प्रसाद सिंह",GYAN="ज्ञान प्रकाश सिंह",MLA="जगदीश नारायण राय";
// Candidate list (client list, 22 Dec). Each entry: [code, label, extra, party group = Q5 code].
// Party groups: 1 NDA (BJP, LJP-R, SBSP) · 2 INDIA (SP) · 3 BSP · 4 ASP + AIMIM · 6 independent.
const CAND=[
  ["1",MLA+" (सपा · वर्तमान विधायक)",,"2"],
  ["2",HARENDRA+" (भाजपा · पूर्व विधायक)",,"1"],
  ["3",GYAN+" (भाजपा · समाजसेवी)",,"1"],
  ["4","संदीप सिंह (भाजपा · पूर्व ब्लॉक प्रमुख, जलालपुर)",,"1"],
  ["14","के.पी. सिंह (भाजपा · पूर्व सांसद, जौनपुर)",,"1"],
  ["15","अजय कुमार सिंह (भाजपा · ज़िलाध्यक्ष, मछलीशहर)",,"1"],
  ["16","अनुराग सिंह (भाजपा · प्रधान, जेठपुरा)",,"1"],
  ["17","धीरज सिंह (भाजपा · डायरेक्टर, कृषि मंत्रालय कोऑपरेटिव, भारत सरकार)",,"1"],
  ["18","अरविंद सिंह (भाजपा · पूर्व राष्ट्रीय कार्यकारिणी सदस्य, किसान मोर्चा)",,"1"],
  ["19","बाघ सिंह चौहान (भाजपा · ज़िला पंचायत सदस्य, मल्हनी)",,"1"],
  ["20","सुनील सिंह (भाजपा · पूर्व मंत्री, किसान मोर्चा)",,"1"],
  ["21","रोहित चौबे (लोजपा (रा) · विधानसभा अध्यक्ष)",,"1"],
  ["22","अरविंद सिंह 'मखरू' (सुभासपा · ब्लॉक प्रमुख, रामनगर)",,"1"],
  ["23","जय प्रकाश सिंह (सुभासपा · प्रोफ़ेसर, टी.डी. कॉलेज)",,"1"],
  ["24","राम चंद्र सिंह (सपा · पूर्व ज़िला परिषद प्रत्याशी, रेहती)",,"2"],
  ["25","आलोक त्रिपाठी 'लकी' (सपा · प्रदेश कार्यकारिणी सदस्य)",,"2"],
  ["26","डॉ. अवध नाथ पाल (सपा · पूर्व ज़िलाध्यक्ष)",,"2"],
  ["27","रत्नाकर चौबे (सपा · वरिष्ठ नेता)",,"2"],
  ["28","राहुल त्रिपाठी (सपा · नेता)",,"2"],
  ["29","रजनीश मिश्रा (सपा · ज़िलाध्यक्ष)",,"2"],
  ["5","डॉ. संतोष कुमार मिश्रा (बसपा · 2022 प्रत्याशी)",,"3"],
  ["9","संजीव कुमार उपाध्याय (बसपा · 2017 प्रत्याशी)",,"3"],
  ["30","मदन गौतम (आसपा · विधानसभा अध्यक्ष)",,"4"],
  ["10","अभिषेक सिंह 'सोनू' (निर्दलीय · 2022 प्रत्याशी)",,"6"]];
const C=[...CAND.map(([k,l,e])=>e?[k,l,e]:[k,l]),
         ["6","[पार्टी] का कोई भी (Anyone from a party) — पार्टी चुनें","party"],["7","अन्य (Other) — नाम लिखें","text"],["8","कोई नहीं (None)"]];
// Q6b: only names from the party picked at Q6 = 6 (all names if the party is "other" or not set).
const candsOf=pt=>{const l=CAND.filter(x=>x[3]===pt);return (l.length?l:CAND).map(([k,l])=>[k,l])};
const ISSUES=[["1","महंगाई (Price rise)"],["2","बेरोज़गारी (Unemployment)"],["3","सड़क/खड़ंजा/गलियाँ (Roads)"],["4","पीने का पानी (Drinking water)"],["5","नाली/जलभराव (Drainage)"],["6","सफ़ाई/कूड़ा (Sanitation)"],["7","बिजली (Electricity)"],
         ["18","सिंचाई/नहर/नलकूप (Irrigation)"],["19","छुट्टा पशु (Stray cattle)"],["20","खाद-बीज/फ़सल का दाम (Fertiliser, crop prices)"],
         ["9","कानून-व्यवस्था/सुरक्षा (Law and order)"],["10","स्वास्थ्य सेवाएँ (Health)"],["11","शिक्षा/स्कूल (Education)"],["12","भ्रष्टाचार (Corruption)"],["13","आवास/शौचालय योजना (Housing scheme)"],
         ["21","राशन/पेंशन (Ration, pension)"],["22","ज़मीन/पट्टे का विवाद (Land disputes)"],["16","सरकारी भर्ती/पेपर लीक (Government recruitment)"],["15","अन्य (Other) — शब्दशः लिखें","text"],["97","कोई समस्या नहीं (No problem)"]];
const SAT=[["1","बहुत संतुष्ट (Very satisfied)"],["2","कुछ हद तक संतुष्ट (Somewhat satisfied)"],["3","कुछ हद तक असंतुष्ट (Somewhat dissatisfied)"],["4","बहुत असंतुष्ट (Very dissatisfied)"]];
const KNOW=[["1","जानते हैं, राय अच्छी (Know, good opinion)"],["2","जानते हैं, राय खराब (Know, poor opinion)"],["3","सिर्फ़ नाम सुना है (Only heard the name)"],["4","नाम नहीं सुना (Never heard)"]];
const TAIL=[["8","अन्य (Other) — नाम लिखें","text"],["9","[[nota]]नोटा: इनमें से कोई नहीं (NOTA)\nNone of the Above"],["96","याद नहीं (Don't remember)"],["97","वोट नहीं डाला (Did not vote)"]];
// 2022 Vidhan Sabha: SP did not field its own candidate here; SBSP fought for the SP alliance on the stick symbol.
const PAST22=[["1","[[lotus]]भाजपा (BJP): डॉ. हरेंद्र प्रसाद सिंह\nBharatiya Janata Party · चिह्न: कमल / Symbol: Lotus"],
  ["2","[[stick]]सुभासपा–सपा गठबंधन (SBSP + SP): जगदीश नारायण राय\nSBSP, SP alliance · 2022 में चिह्न: छड़ी / Symbol in 2022: Stick"],
  ["4","[[elephant]]बसपा (BSP): डॉ. संतोष कुमार मिश्रा\nBahujan Samaj Party · चिह्न: हाथी / Symbol: Elephant"],
  ["3","[[hand]]कांग्रेस (INC): लक्ष्मी नागर\nIndian National Congress · चिह्न: हाथ / Symbol: Hand"],...TAIL];
// 2024 Lok Sabha (Machhlishahr): Congress did not contest; SP stood for the INDIA alliance.
const PAST24=[["1","[[lotus]]भाजपा (BJP): बी.पी. सरोज (भोलानाथ)\nBharatiya Janata Party · चिह्न: कमल / Symbol: Lotus"],
  ["2","[[cycle]]सपा (SP, INDIA गठबंधन): प्रिया सरोज\nSamajwadi Party · चिह्न: साइकिल / Symbol: Cycle"],
  ["4","[[elephant]]बसपा (BSP): कृपा शंकर सरोज\nBahujan Samaj Party · चिह्न: हाथी / Symbol: Elephant"],
  ["6","आज़ाद समाज पार्टी (कांशी राम) (ASP-KR)\nAazad Samaj Party (Kanshi Ram)"],...TAIL];
const guess=l=>l.filter(x=>!["96","97"].includes(x[0]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ICON=/\[\[(\w+)\]\]/g;
const short=l=>String(l).replace(ICON,"").split("\n")[0].split(" — ")[0].split(" · ")[0].trim();
const plain=l=>String(l).replace(ICON,"").replace(/\n/g," · ");
// Name of the respondent's preferred MLA (Q6, or Q6b when Q6 = "anyone from a party"). Null = skip Q12a.
function prefName(a){
  const pick=(id,v)=>{if(!v||["6","8","98","99"].includes(v))return null;if(v==="7")return a[id+"_t7"]||null;const o=C.find(x=>x[0]===v);return o?short(o[1]).replace(/ \(.*$/,""):null};
  return a.Q6==="6"?pick("Q6b",a.Q6b):pick("Q6",a.Q6);
}
function buildQuestions(rotate=true){
  const sh=rotate?shuffle:(x=>x.slice());
  const scenOpts=named=>[["0",named],...P];
  const q9=sh([["Q9a","प्रधानमंत्री नरेंद्र मोदी"],["Q9b","मुख्यमंत्री योगी आदित्यनाथ"],["Q9c","आपकी सांसद प्रिया सरोज (मछलीशहर लोकसभा)"]]);
  const q10c=sh([
    ["Q10c_i","“विधायक की छवि से आप कितने संतुष्ट हैं?”"],
    ["Q10c_ii","“ज़रूरत पड़ने पर विधायक से मिल पाने (उनकी उपलब्धता) से आप कितने संतुष्ट हैं?”"],
    ["Q10c_iii","“इलाके में उनके कराए विकास कार्यों से आप कितने संतुष्ट हैं?”"],
    ["Q10c_v","“सभी गाँवों और सभी वर्गों के लिए बराबर काम करने से आप कितने संतुष्ट हैं?”"]]);
  const q11=sh([["Q11a",MLA],["Q11b",HARENDRA],["Q11c",GYAN],["Q11d","संदीप सिंह"],["Q11e","डॉ. संतोष कुमार मिश्रा"]]);
  const SEC="च · अगर मुक़ाबला बदले";
  const READ="पहले एक बार पढ़ें: “अब मैं कुछ ऐसी स्थितियाँ बताऊँगा/बताऊँगी जो चुनाव से पहले बन सकती हैं। हर स्थिति के बाद बताइए कि आप किसे वोट देंगे।” ";
  // Head-to-heads use the same party codes as Q5, with the named candidate shown.
  const duel=(id,label,text,nda,sp)=>({id,label,sec:SEC,type:"single",cs:true,text,
    options:[["1",`[[lotus]]एनडीए: ${nda}`],["2",`[[cycle]]सपा गठबंधन: ${sp}`],...P.slice(2)],note:"तीनों नाम/पार्टी ज़रूर पढ़ें, एक ही लहजे में। क्रम टैबलेट ने बदला है।"});
  const duels=sh([
    duel("Q12m","Contest: Harendra (NDA) vs Jagdish Narayan (SP)",`“अगर एनडीए से ${HARENDRA}, सपा गठबंधन से ${MLA} और बसपा से कोई उम्मीदवार हो, तो आप किसे वोट देंगे?”`,HARENDRA,MLA),
    duel("Q12n","Contest: Gyan Prakash (NDA) vs Jagdish Narayan (SP)",`“अगर एनडीए से ${GYAN}, सपा गठबंधन से ${MLA} और बसपा से कोई उम्मीदवार हो, तो आप किसे वोट देंगे?”`,GYAN,MLA)]);
  const Q=[
    // ---------- Eligibility, consent, profile ----------
    {id:"Q1a",label:"Lives in Zafrabad",sec:"क · पात्रता",type:"single",options:YN,screenOut:v=>v!=="1",
      text:"“क्या आप इसी इलाके, यानी जफराबाद विधानसभा क्षेत्र में रहते हैं?”",note:"पहले नमस्ते कहें। पूरा परिचय और सहमति (S1) मतदाता होने की पुष्टि के बाद।"},
    {id:"Q1b",label:"On the voter list here",sec:"क · पात्रता",type:"single",options:YN,text:"“क्या आपका नाम यहाँ की वोटर लिस्ट में है?”",note:"नहीं = अगले सवाल में कारण पूछें, फिर इंटरव्यू समाप्त।"},
    {id:"Q1c",label:"Why not on the voter list",sec:"क · पात्रता",type:"single",cs:true,show:a=>a.Q1b==="2",screenOut:()=>true,
      text:"“आपका नाम वोटर लिस्ट में क्यों नहीं है?”",note:"खुलकर पूछें और सबसे मुख्य कारण कोड करें। इसके बाद इंटरव्यू समाप्त होगा।",
      options:[["1","SIR में नाम कट गया / हटा दिया गया"],["2","SIR में गणना प्रपत्र (फ़ॉर्म) नहीं भरा या जमा नहीं किया"],["3","SIR में BLO घर नहीं आया / फ़ॉर्म नहीं मिला"],
               ["4","SIR में नोटिस मिला, पर दस्तावेज़ जमा नहीं कर पाए"],["5","SIR के बाद ड्राफ़्ट / अंतिम लिस्ट में नाम नहीं आया, कारण पता नहीं"],
               ["6","नाम किसी दूसरी जगह की वोटर लिस्ट में है"],["7","पता बदला, नाम यहाँ ट्रांसफ़र नहीं हुआ"],["8","फ़ॉर्म 6 जमा किया, अभी नाम नहीं जुड़ा"],
               ["9","कभी वोटर नहीं बने / फ़ॉर्म 6 नहीं भरा"],["10","पक्का नहीं पता कि नाम है या नहीं"],["11","अन्य (Other) — लिखें","text"]]},
    {id:"S1",label:"Agrees to interview",sec:"परिचय और सहमति",type:"single",options:YN,screenOut:v=>v!=="1",
      text:"“नमस्ते, मेरा नाम ___ है। मैं ___ (सर्वे एजेंसी) की ओर से आया/आई हूँ। हम जफराबाद के लोगों से उनके इलाके और चुनाव के बारे में राय जान रहे हैं। इसमें करीब 10 मिनट लगेंगे। आपके जवाब पूरी तरह गोपनीय रहेंगे और आप चाहें तो किसी भी सवाल को छोड़ सकते हैं। काम की जाँच के लिए यह बातचीत रिकॉर्ड की जाएगी। क्या हम बात शुरू करें?”",
      note:"ऊपर लाल REC दिख रहा हो तभी आगे बढ़ें। नहीं = इंटरव्यू समाप्त (रिकॉर्डिंग नहीं रखी जाएगी)।"},
    {id:"Q2n",label:"Respondent name",sec:"क · पात्रता",type:"text",noCS:true,text:"“कृपया अपना नाम बता दीजिए।”",note:"अनिवार्य। पूरा नाम और उपनाम लिखें।"},
    {id:"Q2a",label:"Panchayat / ward",sec:"क · पात्रता",type:"select",options:(window.PANCHAYATS||[]).map(l=>[l,l]),text:"ग्राम पंचायत / नगर वार्ड",note:"स्टॉप से शुरू किया है तो पहले से चुना हुआ है। जाँचकर आगे बढ़ें।"},
    {id:"Q2b",label:"Gender",sec:"क · पात्रता",type:"single",options:[["M","पुरुष (Male)"],["F","महिला (Female)"],["O","अन्य (Other)"]],text:"लिंग",note:"देखकर दर्ज करें, स्पष्ट न हो तभी पूछें।"},
    {id:"Q2c",label:"Age (completed years)",sec:"क · पात्रता",type:"number",min:10,max:110,screenOut:v=>+v<18,text:"“आपकी उम्र कितने साल है?”",note:"पूरे सालों में सही उम्र लिखें। 18 से कम हो तो इंटरव्यू समाप्त हो जाएगा।"},
    {id:"Q2d",label:"Caste",sec:"क · पात्रता",type:"select",cs:true,text:"“आपकी जाति क्या है?”",note:"खुलकर पूछें और जाति सूची में कोड करें। उपजाति बताएँ तो वही चुनें। धर्म अलग से न पूछें।",options:[...L.casteList,["97","अन्य (Other) — लिखें","text"]]},
    {id:"Q2e",label:"Caste category",sec:"क · पात्रता",type:"single",cs:true,text:"“आप किस वर्ग में आते हैं — सामान्य, पिछड़ा वर्ग, अनुसूचित जाति या अनुसूचित जनजाति?”",note:"उत्तरदाता जो बताए वही दर्ज करें।",
      options:[["1","सामान्य (General)"],["2","अन्य पिछड़ा वर्ग (OBC)"],["3","अनुसूचित जाति (SC)"],["4","अनुसूचित जनजाति (ST)"]]},
    // ---------- Area ----------
    {id:"Q3b",label:"Biggest problems of the area (up to 3)",sec:"ख · आपका इलाका",type:"multi",max:3,cs:true,exclusive:["97"],prompt:true,options:ISSUES,
      text:"“आपके इलाके की सबसे बड़ी समस्या क्या है?” … “और कोई?”",note:"इस भाग में किसी पार्टी या नेता का नाम न लें। अधिकतम 3। खुलकर पूछें। उत्तरदाता कुछ न बता पाए तभी 4–5 विकल्प पढ़ें और “सुझाया गया” चिह्नित करें।"},
    // ---------- Vote intention (before any leader is named by the surveyor) ----------
    {id:"Q4",label:"Likelihood of voting",sec:"ग · वोट का इरादा",type:"single",cs:true,options:[["1","ज़रूर जाएँगे"],["2","शायद जाएँगे"],["3","शायद नहीं"],["4","बिल्कुल नहीं"]],text:"“अगले विधानसभा चुनाव में आप वोट डालने जाएँगे, इसकी कितनी संभावना है?”"},
    {id:"Q5",label:"Party vote if election today",sec:"ग · वोट का इरादा",type:"single",cs:true,secret:true,options:P,text:"“अगर आज विधानसभा चुनाव हों, तो आप किस पार्टी को वोट देंगे?”",
      note:"खुलकर पूछें। उत्तरदाता झिझके या आसपास लोग हों तो कहें: “आप चाहें तो खुद टैबलेट पर चुन सकते हैं, मैं नहीं देखूँगा/देखूँगी।” फिर “गुप्त मतपत्र” बटन दबाकर टैबलेट उन्हें दें।"},
    {id:"Q6",label:"Preferred MLA for this seat",sec:"ग · वोट का इरादा",type:"single",cs:true,options:C,text:"“आप इस सीट से किसे विधायक के रूप में देखना चाहते हैं?”",
      note:"खुलकर पूछें, सूची के नाम पढ़कर न सुनाएँ। पहले वर्तमान विधायक, फिर पार्टी के क्रम में: भाजपा, लोजपा (रा), सुभासपा, सपा, बसपा, आसपा। सूची में न मिले तो नाम लिखें। “पार्टी का कोई भी” हो तो कोड 6 और पार्टी चुनें।"},
    {id:"Q6b",label:"Preferred MLA within the chosen party",sec:"ग · वोट का इरादा",type:"single",cs:true,show:a=>a.Q6==="6",options:C.filter(x=>x[0]!=="6"),optionsFn:a=>[...candsOf(a.Q6_party),...C.slice(-2)],text:"“उस पार्टी में से आप किसे विधायक देखना चाहेंगे?”"},
    {id:"Q7",label:"Who will win this seat (expectation)",sec:"ग · वोट का इरादा",type:"single",cs:true,
      options:[...P.filter(x=>!["7","8"].includes(x[0])).map(([k,l,e])=>["P"+k,"पार्टी: "+l,e]),...C.filter(x=>!["6","8"].includes(x[0])).map(([k,l,e])=>["C"+k,"उम्मीदवार: "+l,e])],
      text:"“आपके हिसाब से इस बार जफराबाद सीट से कौन जीतेगा?”",note:"यहाँ उनकी पसंद नहीं, उनका अनुमान पूछा जा रहा है। पार्टी या उम्मीदवार, जो भी बताएँ।"},
    {id:"Q8",label:"Who will form UP government in 2027",sec:"ग · वोट का इरादा",type:"single",cs:true,options:P.filter(x=>["1","2","3","4","9"].includes(x[0])),
      text:"“आपके हिसाब से 2027 में उत्तर प्रदेश में किसकी सरकार बनेगी?”",note:"खुलकर पूछें। नेता का नाम आए (जैसे योगी, अखिलेश) तो उसकी पार्टी में कोड करें।"},
    // ---------- Past vote ----------
    {id:"Q13b",label:"Party voted 2022 Vidhan Sabha",sec:"छ · पिछला वोट",type:"single",options:PAST22,text:"“2022 के विधानसभा चुनाव में आपने किसे वोट दिया था?”",
      note:"खुलकर पूछें। 2022 में यहाँ सपा का अपना उम्मीदवार नहीं था: “सपा”, “साइकिल”, “राजभर” या “जगदीश राय” कहें तो कोड 2। वोट नहीं डाला हो तो कोड 97।"},
    {id:"Q13b_g",label:"2022 vote, best guess",sec:"छ · पिछला वोट",type:"single",show:a=>a.Q13b==="96",options:guess(PAST22),text:"“सबसे ज़्यादा संभावना किस पार्टी की है?”",note:"अनुमान — अलग खाने में दर्ज होगा।"},
    {id:"Q13d",label:"Party voted 2024 Lok Sabha",sec:"छ · पिछला वोट",type:"single",options:PAST24,text:"“और 2024 के लोकसभा चुनाव में आपने किस पार्टी को वोट दिया था?”",
      note:"खुलकर पूछें। कांग्रेस यहाँ नहीं लड़ी थी: “कांग्रेस” या “गठबंधन” कहें तो कोड 2। वोट नहीं डाला हो तो कोड 97।"},
    {id:"Q13d_g",label:"2024 vote, best guess",sec:"छ · पिछला वोट",type:"single",show:a=>a.Q13d==="96",options:guess(PAST24),text:"“सबसे ज़्यादा संभावना किस पार्टी की है?”",note:"अनुमान — अलग खाने में दर्ज होगा।"},
    // ---------- Leaders and MLA ----------
    {id:"Q9",label:"Satisfaction with leaders",sec:"घ · नेता और विधायक",type:"grid",items:q9,scale:SAT,
      text:"“मैं कुछ नेताओं के नाम लूँगा/लूँगी। बताइए कि आप उनके काम से कितने संतुष्ट हैं: बहुत संतुष्ट, कुछ हद तक संतुष्ट, कुछ हद तक असंतुष्ट, या बहुत असंतुष्ट?”",note:"क्रम टैबलेट ने बदल दिया है। हर नेता के बाद पैमाना दोबारा पढ़ें।"},
    {id:"Q10a",label:"Knows MLA's name",sec:"घ · नेता और विधायक",type:"single",options:[["1",`सही नाम बताया (${MLA})`],["2","नहीं (No / other name)"]],text:"“क्या आप अपने विधायक का नाम जानते हैं?”",note:"कोई संकेत न दें। कोई और नाम बताए तो भी 2 कोड करें।"},
    {id:"Q10b",label:"Satisfaction with MLA",sec:"घ · नेता और विधायक",type:"single",cs:true,options:SAT,text:`“आप अपने विधायक ${MLA} के काम से कितने संतुष्ट हैं?”`,noteFn:a=>a.Q10a==="2"?`पहले कहें: “आपके विधायक ${MLA} हैं।”`:""},
    {id:"Q10c",label:"Satisfaction with MLA on four aspects",sec:"घ · नेता और विधायक",type:"grid",items:q10c,scale:SAT,
      text:`“अब मैं विधायक ${MLA} के काम के कुछ पहलू बताऊँगा/बताऊँगी। हर पहलू के लिए बताइए कि आप कितने संतुष्ट हैं: बहुत संतुष्ट, कुछ हद तक संतुष्ट, कुछ हद तक असंतुष्ट, या बहुत असंतुष्ट?”`,note:"क्रम टैबलेट ने बदल दिया है। हर पहलू के बाद पैमाना दोबारा पढ़ें।"},
    {id:"Q11",label:"Knows and rates local leaders",sec:"घ · नेता और विधायक",type:"grid",items:q11,scale:KNOW,
      text:"“अब मैं जफराबाद के कुछ नेताओं के नाम लूँगा/लूँगी। हर नाम पर बताइए: क्या आप उन्हें जानते हैं? अगर जानते हैं, तो उनके बारे में आपकी राय अच्छी है या खराब?”",note:"सिर्फ़ नाम पढ़ें, पार्टी या पहचान न बताएँ। क्रम टैबलेट ने बदल दिया है।"},
    // ---------- Scenarios ----------
    {...duels[0],note:READ+duels[0].note},duels[1],
    {id:"Q12p",label:"Scenario: SBSP contests this seat for NDA",sec:SEC,type:"single",cs:true,options:[["1","एनडीए: सुभासपा का उम्मीदवार"],...P.slice(1)],text:"“अगर एनडीए की ओर से यह सीट भाजपा की जगह सुभासपा (ओम प्रकाश राजभर की पार्टी) लड़े, तो आप किसे वोट देंगे?”",note:"खुलकर पूछें।"},
    {id:"Q12a",label:"Scenario: preferred MLA (Q6) as independent",sec:SEC,type:"single",cs:true,show:a=>!!prefName(a),
      text:"“आपने जिन्हें विधायक के रूप में देखना चाहा था, [Q6 का नाम], अगर उन्हें टिकट न मिले और वे निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”",
      textFn:a=>`“आपने जिन्हें विधायक के रूप में देखना चाहा था, ${prefName(a)}, अगर उन्हें टिकट न मिले और वे निर्दलीय चुनाव लड़ें, तो आप किसे वोट देंगे?”`,
      optionsFn:a=>scenOpts(`${prefName(a)} (निर्दलीय)`),options:scenOpts("[Q6 का नाम] (निर्दलीय)"),note:"नाम ज़रूर पढ़ें। उत्तरदाता उसी व्यक्ति का नाम ले तो कोड 0 चुनें, पार्टी नहीं।"},
    {id:"Q12j",label:"Scenario: SP and Congress contest separately",sec:SEC,type:"single",cs:true,text:"“अगर सपा और कांग्रेस का गठबंधन न हो और दोनों अलग-अलग उम्मीदवार उतारें, तो आप किसे वोट देंगे?”",
      options:[P[0],["21","[[cycle]]समाजवादी पार्टी (SP)\nSamajwadi Party · चिह्न: साइकिल / Symbol: Cycle"],["22","[[hand]]भारतीय राष्ट्रीय कांग्रेस (INC)\nIndian National Congress · चिह्न: हाथ / Symbol: Hand"],...P.slice(2)],note:"खुलकर पूछें। इस स्थिति में सपा (21) और कांग्रेस (22) अलग-अलग हैं।"},
    {id:"Q12k",label:"Scenario: AIMIM strong Muslim candidate (only to Muslim respondents)",sec:SEC,type:"single",cs:true,show:a=>a.Q2d==="22",options:scenOpts("एआईएमआईएम का मज़बूत मुस्लिम प्रत्याशी"),
      text:"“अगर एआईएमआईएम से कोई मज़बूत मुस्लिम प्रत्याशी चुनाव लड़े, तो आप किसे वोट देंगे?”",note:"खुलकर पूछें। उत्तरदाता इसी प्रत्याशी को चुने तो कोड 0।"},
    // ---------- Closing ----------
    {id:"Q15",label:"Consent to re-contact for checking",sec:"ज · समापन",type:"single",options:YN,text:"“आपके समय के लिए धन्यवाद। काम की जाँच के लिए क्या हमारी टीम आपसे दोबारा संपर्क कर सकती है?”",note:"नहीं = धन्यवाद कहकर समाप्त करें।"},
    {id:"Q15b",label:"Respondent mobile",sec:"ज · समापन",type:"tel",show:a=>a.Q15==="1",text:"“और आपका मोबाइल नंबर?”",note:"अनिवार्य, 10 अंक। नंबर दोहराकर पुष्टि करें।"}
  ];
  return {Q,order:{Q9:q9.map(x=>x[0]),Q10c:q10c.map(x=>x[0]),Q11:q11.map(x=>x[0]),Q12:duels.map(x=>x.id)}};
}
function fullOptions(q,a){const base=(a&&q.optionsFn)?q.optionsFn(a):q.options;return base?[...base,...(q.cs&&ALLOW_CS?CS:[])]:[]}
// Counting interviews against the route-plan targets (field app and control room use the same rules).
// A row is [uid, gender, age, Q13b, Q13b guess, Q13d, Q13d guess, caste]. Past vote: "don't remember" uses the guess;
// "did not vote" and NOTA are not counted against the vote targets.
const V22={"1":0,"2":1,"4":2,"3":3,"8":3},V24={"1":0,"2":1,"4":2,"6":3,"8":3};
window.MIX={VOTE:["भाजपा+","सपा+","बसपा","अन्य"],VOTE_EN:["BJP+","SP+","BSP","Others"],AGE:["18–29","30–49","50+"],
  row:(uid,a)=>[uid,a.Q2b,a.Q2c?+a.Q2c:null,a.Q13b,a.Q13b_g,a.Q13d,a.Q13d_g,a.Q2d],
  band:age=>age==null?null:age<30?0:age<50?1:2,
  v22:r=>V22[r[3]==="96"?r[4]:r[3]],v24:r=>V24[r[5]==="96"?r[6]:r[5]],
  tally(rows){const t={n:0,f:0,age:[0,0,0],v22:[0,0,0,0],v24:[0,0,0,0]};
    rows.forEach(r=>{t.n++;if(r[1]==="F")t.f++;const b=window.MIX.band(r[2]);if(b!=null)t.age[b]++;
      const a=window.MIX.v22(r),c=window.MIX.v24(r);if(a!=null)t.v22[a]++;if(c!=null)t.v24[c]++});return t}};
window.QUESTIONNAIRE={buildQuestions,fullOptions,CS,ALLOW_CS,P,P_PICK,P_OTHER,short,plain,prefName};
})();
