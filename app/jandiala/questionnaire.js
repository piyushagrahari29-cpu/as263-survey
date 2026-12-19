// =====================================================================
// QUESTIONNAIRE: Jandiala (AC 14, SC), Round 3. From the KoBo form (Punjabi + English) sent on 19 Dec 2026.
// Shared by the field app and the control room.
// Option format: [code, "Punjabi\nHindi\nEnglish", extra]  (field app shows Punjabi + Hindi; control room shows English)   extra "text" → write a name / verbatim.
// CODES ARE STORED IN THE DATA: once fieldwork starts never re-use or change a code.
// The KoBo "which village" list is replaced by the route stop (and a full list of the 90 areas).
// =====================================================================
window.LISTS={localities:[]};
(function(){
const pe=(p,h,e)=>p+"\n"+h+"\n"+e;
const YN=[["1",pe("ਹਾਂ","हाँ","Yes")],["2",pe("ਨਹੀਂ","नहीं","No")]];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ICON=/\[\[(\w+)\]\]/g;
// Control room shows the English (last) line; the field app shows Punjabi + Hindi.
const short=l=>{const s=String(l).replace(ICON,"").split("\n");return s[s.length-1].split(" — ")[0].trim()};
const plain=l=>{const s=String(l).replace(ICON,"").split("\n");return (s.length>2?s.slice(0,-1):s).join(" / ")};

const RELIGION=[["1",pe("ਸਿੱਖ","सिख","Sikh")],["2",pe("ਹਿੰਦੂ","हिंदू","Hindu")],["3",pe("ਮੁਸਲਿਮ","मुस्लिम","Muslim")],["4",pe("ਈਸਾਈ","ईसाई","Christian")]];
const CATEGORY=[["1",pe("ਅਨੁਸੂਚਿਤ ਜਾਤੀ","अनुसूचित जाति","SC")],["2",pe("ਪਿਛੜਾ ਵਰਗ","पिछड़ा वर्ग","OBC")],["3",pe("ਜਨਰਲ ਵਰਗ","सामान्य वर्ग","General")],["4",pe("ਹੋਰ","अन्य","Other")]];
const CASTE=[["1",pe("ਮਜ਼੍ਹਬੀ ਸਿੱਖ","मज़हबी सिख","Mazhabi Sikhs")],["2",pe("ਚਮਾਰ / ਰਵਿਦਾਸੀਆ","चमार / रविदासिया","Chamars / Ravidasias")],["3",pe("ਆਦਿ-ਧਰਮੀ","आदि धर्मी","Ad Dharmis")],["4",pe("ਵਾਲਮੀਕਿ","वाल्मीकि","Valmikis")],["5",pe("ਬਾਜ਼ੀਗਰ","बाज़ीगर","Bazigars")],
  ["6",pe("ਜੱਟ ਸਿੱਖ","जट्ट सिख","Jat Sikhs")],["7",pe("ਖੱਤਰੀ","खत्री","Khatris")],["8",pe("ਅਹਲੂਵਾਲੀਆ","अहलूवालिया","Ahluwalias")],["9",pe("ਲੁਬਾਣਾ","लबाणा","Labanas")],["10",pe("ਸੂਦ","सूद","Soods")],["11",pe("ਬਾਣੀਆ / ਮਹਾਜਨ","बनिया / महाजन","Baniyas / Mahajans")],
  ["12",pe("ਰਾਜਪੂਤ","राजपूत","Rajputs")],["13",pe("ਅਰੋੜਾ","अरोड़ा","Aroras")],["14",pe("ਬ੍ਰਾਹਮਣ","ब्राह्मण","Brahmins")],["15",pe("ਸੈਣੀ","सैनी","Sainis")],["16",pe("ਕੰਬੋਜ","कंबोज","Kambojs")],["17",pe("ਨਾਈ","नाई","Nais (barber community)")],
  ["18",pe("ਝੀਂਵਰ","झींवर","Jhinwars")],["19",pe("ਕੁਮ੍ਹਾਰ","कुम्हार","Kumhars (potters)")],["20",pe("ਲੁਹਾਰ","लोहार","Lohars (blacksmiths)")],["21",pe("ਤਰਖਾਣ / ਰਾਮਗੜ੍ਹੀਆ","तरखान / रामगढ़िया","Tarkhans / Ramgarhias (carpenters)")],
  ["22",pe("ਛੀਂਬਾ / ਦਰਜ਼ੀ","छींबा / दर्ज़ी","Chhimbas / Darzis (tailors)")],["23",pe("ਸੁਨਿਆਰ","सुनार","Sunars (goldsmiths)")],["24",pe("ਘੁਮਾਰ","घुमियार","Ghumiars")],["25",pe("ਗੁੱਜਰ","गुज्जर","Gujjars")],["26",pe("ਰਾਏ ਸਿੱਖ","राय सिख","Rai Sikhs")],
  ["97",pe("ਹੋਰ — ਲਿਖੋ","अन्य — लिखें","Other — write"),"text"]];
const OCC=[["1",pe("ਕਿਸਾਨ","किसान","Farmer")],["2",pe("ਖੇਤ ਮਜ਼ਦੂਰ","खेत मज़दूर","Agricultural labour")],["3",pe("ਦੁਕਾਨਦਾਰ / ਵਪਾਰੀ","दुकानदार / व्यापारी","Shopkeeper / Businessman")],["4",pe("ਸਰਕਾਰੀ ਨੌਕਰੀ","सरकारी नौकरी","Government service")],
  ["5",pe("ਪ੍ਰਾਈਵੇਟ ਨੌਕਰੀ","प्राइवेट नौकरी","Private service")],["6",pe("ਦਸਤਕਾਰ","दस्तकार / कारीगर","Artisan")],["7",pe("NRI / ਪਰਿਵਾਰ ਦਾ ਮੈਂਬਰ ਵਿਦੇਸ਼ ਵਿੱਚ","NRI / परिवार का सदस्य विदेश में","NRI / family with member abroad")],["8",pe("ਘਰੇਲੂ ਔਰਤ","गृहिणी","Homemaker")],
  ["9",pe("ਵਿਦਿਆਰਥੀ","विद्यार्थी","Student")],["97",pe("ਹੋਰ","अन्य","Other")]];
const ISSUES=[["1",pe("ਬੇਰੁਜ਼ਗਾਰੀ","बेरोज़गारी","Unemployment")],["2",pe("ਸੜਕਾਂ / ਬੁਨਿਆਦੀ ਢਾਂਚਾ","सड़कें / बुनियादी ढांचा","Roads, infrastructure")],["3",pe("ਪੀਣ ਵਾਲਾ ਪਾਣੀ","पीने का पानी","Drinking water")],["4",pe("ਸਿੰਚਾਈ / ਖੇਤੀ ਸੰਕਟ","सिंचाई / खेती का संकट","Irrigation, agrarian distress")],
  ["5",pe("ਨਸ਼ਾ","नशा","Drug abuse")],["6",pe("ਬਿਜਲੀ","बिजली","Electricity")],["7",pe("ਸਿੱਖਿਆ","शिक्षा","Education")],["8",pe("ਸਿਹਤ ਸਹੂਲਤਾਂ","स्वास्थ्य सुविधाएँ","Health facilities")],["9",pe("ਭ੍ਰਿਸ਼ਟਾਚਾਰ","भ्रष्टाचार","Corruption")],
  ["10",pe("ਕਾਨੂੰਨ ਵਿਵਸਥਾ","कानून व्यवस्था","Law and order")],["11",pe("ਪਰਵਾਸ / ਵਿਦੇਸ਼ ਜਾਣ ਦਾ ਦਬਾਅ","पलायन / विदेश जाने का दबाव","Migration pressure")],["12",pe("ਸੀਵਰੇਜ / ਸਫਾਈ","सीवरेज / सफ़ाई","Sewerage, sanitation")],["97",pe("ਹੋਰ — ਲਿਖੋ","अन्य — लिखें","Other — write"),"text"]];
const DRUGS=[["1",pe("ਬਹੁਤ ਗੰਭੀਰ","बहुत गंभीर","Very serious")],["2",pe("ਕੁਝ ਹੱਦ ਤੱਕ ਗੰਭੀਰ","कुछ हद तक गंभीर","Somewhat serious")],["3",pe("ਬਹੁਤ ਘੱਟ","बहुत कम","Not very serious")],["4",pe("ਬਿਲਕੁਲ ਨਹੀਂ","बिल्कुल समस्या नहीं","Not a problem at all")],["98",pe("ਪਤਾ ਨਹੀਂ","पता नहीं","Don't know")]];
// Preferred MLA. Named people are shown in random order; the "anyone from / undecided / anyone else" rows stay at the end.
const MLA_NAMED=[["1",pe("ਹਰਭਜਨ ਸਿੰਘ ਈ.ਟੀ.ਓ. [ਆਮ ਆਦਮੀ ਪਾਰਟੀ]","हरभजन सिंह ई.टी.ओ. [आम आदमी पार्टी]","Harbhajan Singh E.T.O. [AAP]")],["2",pe("ਐਡਵੋਕੇਟ ਦਿਲਸ਼ੇਰ ਸਿੰਘ [ਵਾਰਿਸ ਪੰਜਾਬ ਦੇ]","एडवोकेट दिलशेर सिंह [वारिस पंजाब दे]","Adv. Dilsher Singh [Waris Punjab De]")],
  ["3",pe("ਚਰਨਪ੍ਰੀਤ ਸਿੰਘ ਟੀਟੋ [ਕਾਂਗਰਸ]","चरणप्रीत सिंह टीटो [कांग्रेस]","Charanpreet Singh Tito [INC]")],["4",pe("ਅਮਨ ਸਿੰਘ ਨਾਟੀ [ਕਾਂਗਰਸ]","अमन सिंह नाटी [कांग्रेस]","Aman Singh Nati [INC]")],
  ["19",pe("ਸੁਖਵਿੰਦਰ ਸਿੰਘ ਬੰਡਾਲਾ (ਡੈਨੀ ਬੰਡਾਲਾ) [ਕਾਂਗਰਸ]","सुखविंदर सिंह बंडाला (डैनी बंडाला) [कांग्रेस]","Sukhwinder Singh Bandala (Danny Bandala) [INC]")],
  ["5",pe("ਸਤਿੰਦਰਜੀਤ ਸਿੰਘ ਛੱਜਲਵੱਡੀ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","सतिंदरजीत सिंह छज्जलवड्डी [भाजपा + अकाली दल]","Satinderjit Singh Chhajjalwaddi [BJP + SAD]")],["6",pe("ਸੰਦੀਪ ਸਿੰਘ AR [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","संदीप सिंह AR [भाजपा + अकाली दल]","Sandeep Singh AR [BJP + SAD]")],
  ["7",pe("ਸੁਖਵਿੰਦਰ ਸਿੰਘ ਪਾਰਸ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","सुखविंदर सिंह पारस [भाजपा + अकाली दल]","Sukhwinder Singh Paras [BJP + SAD]")],["8",pe("ਰਵਿੰਦਰ ਪਾਲ ਕੁੱਕੂ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","रविंदर पाल कुक्कू [भाजपा + अकाली दल]","Ravinder Pal Kukku [BJP + SAD]")],
  ["9",pe("ਹਰਦੀਪ ਸਿੰਘ ਗਿੱਲ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","हरदीप सिंह गिल [भाजपा + अकाली दल]","Hardeep Singh Gill [BJP + SAD]")],["10",pe("ਕੰਵਰਬੀਰ ਸਿੰਘ [ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ]","कंवरबीर सिंह [भाजपा + अकाली दल]","Kanwarbir Singh [BJP + SAD]")],
  ["11",pe("ਜਗਰੂਪ ਸਿੰਘ ਰੂਬੀ [ਆਮ ਆਦਮੀ ਪਾਰਟੀ]","जगरूप सिंह रूबी [आम आदमी पार्टी]","Jagroop Singh Ruby [AAP]")],["12",pe("ਸਤਿੰਦਰ ਸਿੰਘ [ਆਮ ਆਦਮੀ ਪਾਰਟੀ]","सतिंदर सिंह [आम आदमी पार्टी]","Satinder Singh [AAP]")],["13",pe("ਅਮਨ ਵਿਰਕ [ਆਮ ਆਦਮੀ ਪਾਰਟੀ]","अमन विर्क [आम आदमी पार्टी]","Aman Virk [AAP]")]];
const MLA_TAIL=[["14",pe("ਕਾਂਗਰਸ ਵਿੱਚੋਂ ਕੋਈ ਵੀ","कांग्रेस से कोई भी","Anyone from Congress")],["15",pe("ਆਮ ਆਦਮੀ ਪਾਰਟੀ ਵਿੱਚੋਂ ਕੋਈ ਵੀ","आम आदमी पार्टी से कोई भी","Anyone from AAP")],["16",pe("ਵਾਰਿਸ ਪੰਜਾਬ ਦੇ ਵਿੱਚੋਂ ਕੋਈ ਵੀ","वारिस पंजाब दे से कोई भी","Anyone from Waris Punjab De")],
  ["17",pe("ਭਾਜਪਾ + ਅਕਾਲੀ ਦਲ ਵਿੱਚੋਂ ਕੋਈ ਵੀ","भाजपा + अकाली दल से कोई भी","Anyone from BJP + SAD")],["18",pe("ਅਜੇ ਤੈਅ ਨਹੀਂ","अभी तय नहीं","Undecided")],["20",pe("ਕੋਈ ਹੋਰ","कोई और","Anyone else")]];
const VOTE=[["1",pe("ਆਮ ਆਦਮੀ ਪਾਰਟੀ","आम आदमी पार्टी","AAP")],["2",pe("ਭਾਰਤੀ ਰਾਸ਼ਟਰੀ ਕਾਂਗਰਸ","भारतीय राष्ट्रीय कांग्रेस","INC")],["3",pe("ਸ਼੍ਰੋਮਣੀ ਅਕਾਲੀ ਦਲ + ਭਾਰਤੀ ਜਨਤਾ ਪਾਰਟੀ","शिरोमणि अकाली दल + भाजपा","SAD + BJP")],["4",pe("ਵਾਰਿਸ ਪੰਜਾਬ ਦੇ","वारिस पंजाब दे","Waris Punjab De")],
  ["5",pe("ਬਹੁਜਨ ਸਮਾਜ ਪਾਰਟੀ","बहुजन समाज पार्टी","BSP")],["6",pe("ਸ਼੍ਰੋਮਣੀ ਅਕਾਲੀ ਦਲ (ਅੰਮ੍ਰਿਤਸਰ)","शिरोमणि अकाली दल (अमृतसर)","SAD (A)")],["7",pe("ਹੋਰ / ਆਜ਼ਾਦ","अन्य / निर्दलीय","Other / Independent")],["8",pe("ਅਨਿਸ਼ਚਿਤ","अभी तय नहीं","Undecided")],["9",pe("ਇਹਨਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ","इनमें से कोई नहीं (नोटा)","NOTA")]];
// 2022 Vidhan Sabha, AC 14 Jandiala: candidates in random order, "did not vote" last.
const V22_NAMED=[["1",pe("ਹਰਭਜਨ ਸਿੰਘ ਈ.ਟੀ.ਓ. (ਆਪ)","हरभजन सिंह ई.टी.ओ. (आप)","Harbhajan Singh E.T.O. (AAP)")],["2",pe("ਸੁਖਵਿੰਦਰ ਸਿੰਘ ਡੈਨੀ ਬੰਡਾਲਾ (ਕਾਂਗਰਸ)","सुखविंदर सिंह डैनी बंडाला (कांग्रेस)","Sukhwinder Singh Danny Bandala (INC)")],
  ["3",pe("ਸਤਿੰਦਰਜੀਤ ਸਿੰਘ ਛੱਜਲਵੱਡੀ (ਅਕਾਲੀ ਦਲ)","सतिंदरजीत सिंह छज्जलवड्डी (अकाली दल)","Satinderjit Singh Chhajjalwaddi (SAD)")],["4",pe("ਬਖਸ਼ੀਸ਼ ਸਿੰਘ ਉੱਪਲ (ਅਕਾਲੀ ਦਲ ਅੰਮ੍ਰਿਤਸਰ)","बख्शीश सिंह उप्पल (अकाली दल अमृतसर)","Bakhshish Singh Uppal (SAD Amritsar)")],
  ["5",pe("ਗੁਰਨਾਮ ਸਿੰਘ ਦਾਊਦ (ਆਜ਼ਾਦ)","गुरनाम सिंह दाऊद (निर्दलीय)","Gurnam Singh Daud (IND)")],["7",pe("ਬਿਕਰ ਸਿੰਘ (ਆਜ਼ਾਦ)","बिकर सिंह (निर्दलीय)","Bikar Singh (IND)")],["8",pe("ਪਰਮਜੀਤ ਕੌਰ (ਆਜ਼ਾਦ)","परमजीत कौर (निर्दलीय)","Paramjeet Kaur (IND)")],
  ["9",pe("ਹਰਦੀਪ ਸਿੰਘ (ਬਸਪਾ ਅੰਬੇਡਕਰ)","हरदीप सिंह (बसपा अंबेडकर)","Hardeep Singh (BSP Ambedkar)")],["10",pe("ਗਗਨਦੀਪ ਸਿੰਘ ਏ.ਆਰ. (ਪੀ.ਐਲ.ਸੀ.)","गगनदीप सिंह ए.आर. (पी.एल.सी.)","Gagandeep Singh A.R. (PLC)")],["11",pe("ਹਰਪਾਲ ਸਿੰਘ (ਆਜ਼ਾਦ)","हरपाल सिंह (निर्दलीय)","Harpal Singh (IND)")],
  ["12",pe("ਧਰਮਿੰਦਰ ਸਿੰਘ (ਸਾਂਝੀ ਵਿਰਾਸਤ ਪਾਰਟੀ)","धर्मिंदर सिंह (सांझी विरासत पार्टी)","Dharminder Singh (Sanjhi Virasat Party)")],["6",pe("ਇਹਨਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ (NOTA)","इनमें से कोई नहीं (नोटा)","NOTA")]];
const V22_TAIL=[["13",pe("ਵੋਟ ਨਹੀਂ ਪਾਈ","वोट नहीं डाला","Did not vote")]];
const V24=[["1",pe("ਅੰਮ੍ਰਿਤਪਾਲ ਸਿੰਘ (ਆਜ਼ਾਦ)","अमृतपाल सिंह (निर्दलीय)","Amritpal Singh (IND)")],["2",pe("ਕੁਲਬੀਰ ਸਿੰਘ ਜ਼ੀਰਾ (ਕਾਂਗਰਸ)","कुलबीर सिंह ज़ीरा (कांग्रेस)","Kulbir Singh Zira (INC)")],["3",pe("ਲਾਲਜੀਤ ਸਿੰਘ ਭੁੱਲਰ (ਆਪ)","लालजीत सिंह भुल्लर (आप)","Laljit Singh Bhullar (AAP)")],
  ["4",pe("ਵਿਰਸਾ ਸਿੰਘ ਵਲਟੋਹਾ (ਅਕਾਲੀ ਦਲ)","विरसा सिंह वल्टोहा (अकाली दल)","Virsa Singh Valtoha (SAD)")],["5",pe("ਮਨਜੀਤ ਸਿੰਘ ਮੰਨਾ (ਭਾਜਪਾ)","मनजीत सिंह मन्ना (भाजपा)","Manjit Singh Manna (BJP)")],["6",pe("ਪਰਮਜੀਤ ਸਿੰਘ (ਆਜ਼ਾਦ)","परमजीत सिंह (निर्दलीय)","Paramjit Singh (IND)")],
  ["7",pe("ਹੋਰ","अन्य","Others")],["8",pe("ਇਹਨਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ","इनमें से कोई नहीं (नोटा)","NOTA")],["9",pe("ਵੋਟ ਨਹੀਂ ਪਾਈ","वोट नहीं डाला","Did not vote")]];
const IMAGE=[["1",pe("ਬਹੁਤ ਅੱਛੀ","बहुत अच्छी","Very good")],["2",pe("ਅੱਛੀ","अच्छी","Good")],["3",pe("ਖ਼ਰਾਬ","ख़राब","Poor")],["4",pe("ਬਹੁਤ ਖ਼ਰਾਬ","बहुत ख़राब","Very poor")]];
// For the dashboard: 2022 vote (Q11) → party, to compare with the past-vote quotas of the sample plan.
const PAST_PARTY={"1":"AAP","2":"INC","3":"SAD","4":"Others","5":"Others","7":"Others","8":"Others","9":"Others","10":"Others","11":"Others","12":"Others","6":"Others"};

function buildQuestions(rotate=true){
  const AREAS=window.AREAS||[];
  const sh=rotate?shuffle:(x=>x.slice());
  const mla=[...sh(MLA_NAMED),...MLA_TAIL],v22=[...sh(V22_NAMED.slice(0,-1)),V22_NAMED[V22_NAMED.length-1],...V22_TAIL];
  const Q=[
    {id:"Q2a",label:"Village / area",sec:"ਪਿੰਡ · गाँव",type:"select",options:AREAS.map(a=>[a.area,a.area+(a.pa?" · "+a.pa:"")+" ("+a.region+")"]),
      text:"ਤੁਸੀਂ ਕਿਹੜੇ ਪਿੰਡ ਵਿੱਚ ਹੋ? (ਸਰਵੇਖਣਕਰਤਾ ਭਰੇ) / आप किस गाँव में हैं? (सर्वेक्षक भरे)",note:"ਸਟਾਪ ਤੋਂ ਸ਼ੁਰੂ ਕੀਤਾ ਹੈ ਤਾਂ ਪਹਿਲਾਂ ਹੀ ਚੁਣਿਆ ਹੈ। ਜਾਂਚ ਕੇ ਅੱਗੇ ਵਧੋ। / स्टॉप से शुरू किया है तो पहले से चुना हुआ है। जाँच कर आगे बढ़ें।"},
    {id:"Q1a",label:"Voter of Jandiala (SC) AC with Punjab voter ID",sec:"ਯੋਗਤਾ · योग्यता",type:"single",options:YN,screenOut:v=>v!=="1",
      text:"ਕੀ ਤੁਸੀਂ ਜੰਡਿਆਲਾ (ਰਾਖਵੀਂ) ਵਿਧਾਨ ਸਭਾ ਦੇ ਵੋਟਰ ਹੋ? ਕੀ ਤੁਹਾਡੇ ਕੋਲ ਪੰਜਾਬ ਦਾ ਵੋਟਰ ID ਕਾਰਡ ਹੈ? / क्या आप जंडियाला (आरक्षित) विधानसभा के मतदाता हैं? क्या आपके पास पंजाब का वोटर ID कार्ड है?",note:"ਨਹੀਂ = ਇੰਟਰਵਿਊ ਖ਼ਤਮ। / नहीं = इंटरव्यू ख़त्म।"},
    {id:"Q1b",label:"Votes in this locality / village",sec:"ਯੋਗਤਾ · योग्यता",type:"single",options:YN,
      text:"ਕੀ ਤੁਸੀਂ ਇਸ ਇਲਾਕੇ/ਪਿੰਡ ਵਿੱਚ ਵੋਟ ਪਾਉਂਦੇ ਹੋ ਜਾਂ ਨਹੀਂ? / क्या आप इसी इलाके/गाँव में वोट डालते हैं या नहीं?"},
    {id:"Q2b",label:"Gender",sec:"ਜਾਣਕਾਰੀ · जानकारी",type:"single",options:[["M",pe("ਪੁਰਖ","पुरुष","Male")],["F",pe("ਇਸਤਰੀ","महिला","Female")],["O",pe("ਹੋਰ","अन्य","Other")]],
      text:"ਉੱਤਰਦਾਤਾ ਦਾ ਲਿੰਗ ਭਰੋ / उत्तरदाता का लिंग भरें",note:"ਦੇਖ ਕੇ ਭਰੋ। / देखकर भरें।"},
    {id:"Q2c",label:"Age (completed years)",sec:"ਜਾਣਕਾਰੀ · जानकारी",type:"number",min:10,max:110,screenOut:v=>+v<18,
      text:"ਤੁਹਾਡੀ ਉਮਰ ਕਿੰਨੀ ਹੈ? / आपकी उम्र कितनी है?",note:"18 ਤੋਂ ਘੱਟ = ਇੰਟਰਵਿਊ ਖ਼ਤਮ। / 18 से कम = इंटरव्यू ख़त्म।"},
    {id:"Q3",label:"Religion",sec:"ਜਾਣਕਾਰੀ · जानकारी",type:"single",options:RELIGION,text:"ਤੁਸੀਂ ਕਿਸ ਧਰਮ ਦਾ ਪਾਲਣ ਕਰਦੇ ਹੋ? / आप किस धर्म को मानते हैं?"},
    {id:"Q4",label:"Caste category",sec:"ਜਾਣਕਾਰੀ · जानकारी",type:"single",optional:true,options:CATEGORY,text:"ਤੁਸੀਂ ਕਿਸ ਜਾਤੀ-ਵਰਗ ਦੇ ਹੋ? / आप किस जाति-वर्ग से हैं?",note:"ਮਰਜ਼ੀ ਨਾਲ — ਨਾ ਦੱਸਣ ਤਾਂ ਖ਼ਾਲੀ ਛੱਡ ਕੇ ਅੱਗੇ। / मर्ज़ी से।"},
    {id:"Q5",label:"Caste / sub-caste",sec:"ਜਾਣਕਾਰੀ · जानकारी",type:"select",optional:true,options:CASTE,text:"ਤੁਸੀਂ ਕਿਸ ਜਾਤੀ ਦੇ ਹੋ? / आप किस जाति से हैं?",note:"ਮਰਜ਼ੀ ਨਾਲ। / मर्ज़ी से।"},
    {id:"Q6",label:"Occupation",sec:"ਜਾਣਕਾਰੀ · जानकारी",type:"single",optional:true,options:OCC,text:"ਤੁਸੀਂ ਕਿਹੜਾ ਕਿੱਤਾ ਕਰਦੇ ਹੋ? / आप क्या काम करते हैं?",note:"ਮਰਜ਼ੀ ਨਾਲ। / मर्ज़ी से।"},
    {id:"Q7",label:"Biggest issues (up to 3)",sec:"ਮੁੱਦੇ · मुद्दे",type:"multi",max:3,options:ISSUES,
      text:"ਤੁਹਾਡੇ ਹਲਕੇ ਵਿੱਚ ਲੋਕਾਂ ਨੂੰ ਦਰਪੇਸ਼ ਸਭ ਤੋਂ ਵੱਡੀਆਂ ਸਮੱਸਿਆਵਾਂ ਕਿਹੜੀਆਂ ਹਨ? (ਵੱਧ ਤੋਂ ਵੱਧ 3) / आपके हलके में लोगों की सबसे बड़ी समस्याएँ कौन-सी हैं? (अधिकतम 3)"},
    {id:"Q8",label:"How serious is the drug problem",sec:"ਮੁੱਦੇ · मुद्दे",type:"single",options:DRUGS,
      text:"ਤੁਹਾਡੇ ਖ਼ਿਆਲ ਵਿੱਚ ਤੁਹਾਡੇ ਇਲਾਕੇ (ਜੰਡਿਆਲਾ) ਵਿੱਚ ਨਸ਼ਿਆਂ ਦੀ ਸਮੱਸਿਆ ਕਿੰਨੀ ਗੰਭੀਰ ਹੈ? / आपकी राय में आपके इलाके (जंडियाला) में नशे की समस्या कितनी गंभीर है?"},
    {id:"Q9",label:"Preferred MLA",sec:"ਵਿਧਾਇਕ · विधायक",type:"single",options:mla,
      text:"ਤੁਸੀਂ ਆਪਣੇ ਵਿਧਾਨ ਸਭਾ ਹਲਕੇ ਵਿੱਚ ਕਿਸ ਨੂੰ ਵਿਧਾਇਕ ਦੇ ਰੂਪ ਵਿੱਚ ਦੇਖਣਾ ਚਾਹੁੰਦੇ ਹੋ? / आप अपने विधानसभा हलके में किसे विधायक के रूप में देखना चाहते हैं?",note:"ਨਾਂ ਟੈਬਲੇਟ ਨੇ ਬੇਤਰਤੀਬ ਕ੍ਰਮ ਵਿੱਚ ਰੱਖੇ ਹਨ। / नाम बेतरतीब क्रम में हैं।"},
    {id:"Q9b",label:"Preferred MLA, name and party (only if Q9 = anyone else)",sec:"ਵਿਧਾਇਕ · विधायक",type:"text",noCS:true,show:a=>a.Q9==="20",
      text:"ਤੁਸੀਂ ਕਿਸ ਨੂੰ ਵਿਧਾਇਕ ਦੇ ਰੂਪ ਵਿੱਚ ਦੇਖਣਾ ਚਾਹੁੰਦੇ ਹੋ? ਨਾਂ ਅਤੇ ਪਾਰਟੀ ਦੱਸੋ / आप किसे विधायक के रूप में देखना चाहते हैं? नाम और पार्टी बताइए",note:"ਨਾਂ ਅਤੇ ਪਾਰਟੀ ਦੋਵੇਂ ਲਿਖੋ / नाम और पार्टी दोनों लिखें"},
    {id:"Q10",label:"Party vote if election today",sec:"ਵੋਟ · वोट",type:"single",options:VOTE,
      text:"ਜੇ ਅੱਜ ਪੰਜਾਬ ਵਿੱਚ ਵਿਧਾਨ ਸਭਾ ਚੋਣ ਹੋਵੇ ਤਾਂ ਤੁਸੀਂ ਕਿਸ ਪਾਰਟੀ ਜਾਂ ਆਜ਼ਾਦ ਉਮੀਦਵਾਰ ਨੂੰ ਵੋਟ ਦਿਓਗੇ? / अगर आज पंजाब में विधानसभा चुनाव हों तो आप किस पार्टी या निर्दलीय उम्मीदवार को वोट देंगे?"},
    {id:"Q11",label:"Vote 2022 Vidhan Sabha",sec:"ਵੋਟ · वोट",type:"single",options:v22,text:"2022 ਵਿੱਚ ਤੁਸੀਂ ਕਿਸ ਪ੍ਰਤਿਆਸ਼ੀ ਨੂੰ ਵੋਟ ਦਿੱਤੀ ਸੀ? / 2022 में आपने किस उम्मीदवार को वोट दिया था?",note:"ਨਾਂ ਬੇਤਰਤੀਬ ਕ੍ਰਮ ਵਿੱਚ ਹਨ। / नाम बेतरतीब क्रम में हैं।"},
    {id:"Q12",label:"Vote 2024 Lok Sabha",sec:"ਵੋਟ · वोट",type:"single",options:V24,text:"2024 ਵਿੱਚ ਤੁਸੀਂ ਕਿਸ ਪ੍ਰਤਿਆਸ਼ੀ ਨੂੰ ਵੋਟ ਦਿੱਤੀ ਸੀ? / 2024 में आपने किस उम्मीदवार को वोट दिया था?"},
    {id:"Q13",label:"Knows MLA Harbhajan Singh E.T.O.",sec:"ਵਿਧਾਇਕ · विधायक",type:"single",options:YN,text:"ਕੀ ਤੁਸੀਂ ਆਪਣੇ ਵਰਤਮਾਨ ਵਿਧਾਇਕ ਹਰਭਜਨ ਸਿੰਘ ਈ.ਟੀ.ਓ. ਨੂੰ ਜਾਣਦੇ ਹੋ? / क्या आप अपने मौजूदा विधायक हरभजन सिंह ई.टी.ओ. को जानते हैं?"},
    {id:"Q14",label:"Image of current MLA",sec:"ਵਿਧਾਇਕ · विधायक",type:"single",options:IMAGE,text:"ਤੁਹਾਡੇ ਵਰਤਮਾਨ ਵਿਧਾਇਕ ਹਰਭਜਨ ਸਿੰਘ ਈ.ਟੀ.ਓ. ਦੀ ਛਵੀ ਕਿਵੇਂ ਹੈ? / आपके मौजूदा विधायक हरभजन सिंह ई.टी.ओ. की छवि कैसी है?"},
    {id:"Q15",label:"Satisfaction with MLA's availability",sec:"ਵਿਧਾਇਕ · विधायक",type:"single",options:IMAGE,text:"ਤੁਸੀਂ ਆਪਣੇ ਵਿਧਾਇਕ ਦੀ ਉਪਲਬਧਤਾ ਤੋਂ ਕਿੰਨੇ ਸੰਤੁਸ਼ਟ ਹੋ? / आप अपने विधायक की उपलब्धता से कितने संतुष्ट हैं?"},
    {id:"Q2n",label:"Respondent first name",sec:"ਜਾਣਕਾਰੀ · जानकारी",type:"text",noCS:true,text:"ਤੁਹਾਡਾ ਨਾਂ ਕੀ ਹੈ? / आपका नाम क्या है?"},
    {id:"Q2m",label:"Mobile number",sec:"ਜਾਣਕਾਰੀ · जानकारी",type:"tel",optional:true,text:"ਆਪਣਾ ਮੋਬਾਈਲ ਨੰਬਰ ਦੱਸੋ / अपना मोबाइल नंबर बताइए",
      note:"ਮਰਜ਼ੀ ਨਾਲ। 10 ਅੰਕ, ਦੁਹਰਾ ਕੇ ਪੱਕਾ ਕਰੋ। ਜਾਂਚ ਲਈ ਕਾਲ ਆ ਸਕਦੀ ਹੈ। / मर्ज़ी से। 10 अंक, दोहराकर पक्का करें। जाँच के लिए कॉल आ सकती है।"}
  ];
  return {Q,order:{Q9:mla.map(x=>x[0]),Q11:v22.map(x=>x[0])}};
}
function fullOptions(q,a){const base=(a&&q.optionsFn)?q.optionsFn(a):q.options;return base?base.slice():[]}
window.QUESTIONNAIRE={buildQuestions,fullOptions,CS:[],ALLOW_CS:false,P:VOTE,P_PICK:VOTE,P_OTHER:"7",short,plain,prefName:()=>null,PAST_PARTY};
})();
