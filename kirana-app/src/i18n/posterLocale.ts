// ─────────────────────────────────────────────────────────
// Poster Studio localization — 11 languages, festival calendar & palettes.
// Used by Marketing.tsx (the shop-owner poster/video maker).
// {shop} is replaced with the shop's name at render time.
// ─────────────────────────────────────────────────────────

export type Lang = 'en' | 'hi' | 'mr' | 'ta' | 'te' | 'gu' | 'bn' | 'kn' | 'ml' | 'or' | 'pa';
export type TplText = { badge: string; headline: string; subline: string };

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'mr', label: 'मराठी' },
  { id: 'ta', label: 'தமிழ்' },
  { id: 'te', label: 'తెలుగు' },
  { id: 'gu', label: 'ગુજરાતી' },
  { id: 'bn', label: 'বাংলা' },
  { id: 'kn', label: 'ಕನ್ನಡ' },
  { id: 'ml', label: 'മലയാളം' },
  { id: 'or', label: 'ଓଡ଼ିଆ' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ' },
];

// ── Generic + video template copy, by template id → language ────────────────
export const TPL_TEXT: Record<string, Partial<Record<Lang, TplText>>> = {
  announce: {
    en: { badge: 'WE ARE NOW ONLINE', headline: '{shop} is now ONLINE!', subline: 'Order from home — delivered in 30 minutes' },
    hi: { badge: 'अब ऑनलाइन', headline: '{shop} अब ऑनलाइन है!', subline: 'घर बैठे ऑर्डर करें — 30 मिनट में डिलीवरी' },
    mr: { badge: 'आता ऑनलाइन', headline: '{shop} आता ऑनलाइन!', subline: 'घरबसल्या ऑर्डर करा — 30 मिनिटांत डिलिव्हरी' },
    ta: { badge: 'இப்போது ஆன்லைனில்', headline: '{shop} இப்போது ஆன்லைனில்!', subline: 'வீட்டிலிருந்தே ஆர்டர் செய்யுங்கள் — 30 நிமிடத்தில் டெலிவரி' },
    te: { badge: 'ఇప్పుడు ఆన్‌లైన్‌లో', headline: '{shop} ఇప్పుడు ఆన్‌లైన్‌లో!', subline: 'ఇంటి నుండే ఆర్డర్ చేయండి — 30 నిమిషాల్లో డెలివరీ' },
    gu: { badge: 'હવે ઓનલાઇન', headline: '{shop} હવે ઓનલાઇન!', subline: 'ઘરેથી ઓર્ડર કરો — 30 મિનિટમાં ડિલિવરી' },
    bn: { badge: 'এখন অনলাইন', headline: '{shop} এখন অনলাইনে!', subline: 'ঘরে বসে অর্ডার করুন — ৩০ মিনিটে ডেলিভারি' },
    kn: { badge: 'ಈಗ ಆನ್‌ಲೈನ್', headline: '{shop} ಈಗ ಆನ್‌ಲೈನ್!', subline: 'ಮನೆಯಿಂದಲೇ ಆರ್ಡರ್ ಮಾಡಿ — 30 ನಿಮಿಷದಲ್ಲಿ ಡೆಲಿವರಿ' },
    ml: { badge: 'ഇപ്പോൾ ഓൺലൈൻ', headline: '{shop} ഇപ്പോൾ ഓൺലൈൻ!', subline: 'വീട്ടിലിരുന്ന് ഓർഡർ ചെയ്യൂ — 30 മിനിറ്റിൽ ഡെലിവറി' },
    or: { badge: 'ବର୍ତ୍ତମାନ ଅନଲାଇନ', headline: '{shop} ବର୍ତ୍ତମାନ ଅନଲାଇନ!', subline: 'ଘରୁ ଅର୍ଡର କରନ୍ତୁ — 30 ମିନିଟରେ ଡେଲିଭରି' },
    pa: { badge: 'ਹੁਣ ਆਨਲਾਈਨ', headline: '{shop} ਹੁਣ ਆਨਲਾਈਨ!', subline: 'ਘਰੋਂ ਆਰਡਰ ਕਰੋ — 30 ਮਿੰਟ ਵਿੱਚ ਡਿਲਿਵਰੀ' },
  },
  offer: {
    en: { badge: 'THIS WEEK ONLY', headline: 'FLAT 20% OFF', subline: 'Big savings on groceries at {shop}' },
    hi: { badge: 'सिर्फ़ इस हफ़्ते', headline: '20% की छूट', subline: '{shop} पर किराने में बड़ी बचत' },
    mr: { badge: 'फक्त या आठवड्यात', headline: '20% सूट', subline: '{shop} वर किराण्यात मोठी बचत' },
    ta: { badge: 'இந்த வாரம் மட்டும்', headline: '20% தள்ளுபடி', subline: '{shop} இல் மளிகையில் பெரிய சேமிப்பு' },
    te: { badge: 'ఈ వారం మాత్రమే', headline: '20% తగ్గింపు', subline: '{shop} లో నిత్యావసరాలపై పెద్ద ఆదా' },
    gu: { badge: 'ફક્ત આ અઠવાડિયે', headline: '20% છૂટ', subline: '{shop} પર કરિયાણામાં મોટી બચત' },
    bn: { badge: 'শুধু এই সপ্তাহে', headline: '২০% ছাড়', subline: '{shop} এ মুদিতে বড় সাশ্রয়' },
    kn: { badge: 'ಈ ವಾರ ಮಾತ್ರ', headline: '20% ರಿಯಾಯಿತಿ', subline: '{shop} ನಲ್ಲಿ ದಿನಸಿಯಲ್ಲಿ ದೊಡ್ಡ ಉಳಿತಾಯ' },
    ml: { badge: 'ഈ ആഴ്ച മാത്രം', headline: '20% കിഴിവ്', subline: '{shop} ൽ പലവ്യഞ്ജനത്തിൽ വലിയ ലാഭം' },
    or: { badge: 'କେବଳ ଏହି ସପ୍ତାହ', headline: '20% ଛାଡ଼', subline: '{shop} ରେ ମୁଦି ସାମଗ୍ରୀରେ ବଡ଼ ସଞ୍ଚୟ' },
    pa: { badge: 'ਸਿਰਫ਼ ਇਸ ਹਫ਼ਤੇ', headline: '20% ਛੋਟ', subline: '{shop} ਤੇ ਰਾਸ਼ਨ ਵਿੱਚ ਵੱਡੀ ਬੱਚਤ' },
  },
  festive: {
    en: { badge: 'FESTIVE SPECIAL', headline: 'Festive offers at {shop}!', subline: 'Fresh stock · best prices · free delivery' },
    hi: { badge: 'त्योहार स्पेशल', headline: '{shop} पर त्योहार के ऑफ़र!', subline: 'ताज़ा स्टॉक · सही दाम · फ्री डिलीवरी' },
    mr: { badge: 'सणाचा खास', headline: '{shop} वर सणाचे ऑफर!', subline: 'ताजा स्टॉक · उत्तम भाव · मोफत डिलिव्हरी' },
    ta: { badge: 'பண்டிகை சிறப்பு', headline: '{shop} இல் பண்டிகை சலுகைகள்!', subline: 'புதிய சரக்கு · சிறந்த விலை · இலவச டெலிவரி' },
    te: { badge: 'పండుగ ప్రత్యేకం', headline: '{shop} లో పండుగ ఆఫర్లు!', subline: 'తాజా సరుకు · మంచి ధర · ఉచిత డెలివరీ' },
    gu: { badge: 'તહેવાર સ્પેશિયલ', headline: '{shop} પર તહેવારના ઓફર!', subline: 'તાજો સ્ટોક · શ્રેષ્ઠ ભાવ · મફત ડિલિવરી' },
    bn: { badge: 'উৎসব স্পেশাল', headline: '{shop} এ উৎসবের অফার!', subline: 'তাজা স্টক · সেরা দাম · ফ্রি ডেলিভারি' },
    kn: { badge: 'ಹಬ್ಬದ ವಿಶೇಷ', headline: '{shop} ನಲ್ಲಿ ಹಬ್ಬದ ಆಫರ್‌ಗಳು!', subline: 'ತಾಜಾ ಸ್ಟಾಕ್ · ಉತ್ತಮ ಬೆಲೆ · ಉಚಿತ ಡೆಲಿವರಿ' },
    ml: { badge: 'ഉത്സവ സ്പെഷ്യൽ', headline: '{shop} ൽ ഉത്സവ ഓഫറുകൾ!', subline: 'പുതിയ സ്റ്റോക്ക് · മികച്ച വില · സൗജന്യ ഡെലിവറി' },
    or: { badge: 'ପର୍ବ ସ୍ପେସିଆଲ', headline: '{shop} ରେ ପର୍ବର ଅଫର!', subline: 'ତାଜା ଷ୍ଟକ · ସର୍ବୋତ୍ତମ ଦାମ · ମାଗଣା ଡେଲିଭରି' },
    pa: { badge: 'ਤਿਉਹਾਰ ਸਪੈਸ਼ਲ', headline: '{shop} ਤੇ ਤਿਉਹਾਰੀ ਆਫ਼ਰ!', subline: 'ਤਾਜ਼ਾ ਸਟਾਕ · ਵਧੀਆ ਭਾਅ · ਮੁਫ਼ਤ ਡਿਲਿਵਰੀ' },
  },
  delivery: {
    en: { badge: 'FREE DELIVERY', headline: 'Free home delivery!', subline: 'On orders above ₹199 from {shop}' },
    hi: { badge: 'फ्री डिलीवरी', headline: 'घर तक मुफ़्त डिलीवरी!', subline: '{shop} से ₹199 से ऊपर के ऑर्डर पर' },
    mr: { badge: 'मोफत डिलिव्हरी', headline: 'घरपोच मोफत डिलिव्हरी!', subline: '{shop} वरून ₹199 वरील ऑर्डरवर' },
    ta: { badge: 'இலவச டெலிவரி', headline: 'வீட்டிற்கு இலவச டெலிவரி!', subline: '{shop} இல் ₹199 மேல் ஆர்டர்களுக்கு' },
    te: { badge: 'ఉచిత డెలివరీ', headline: 'ఇంటికి ఉచిత డెలివరీ!', subline: '{shop} నుండి ₹199 పైన ఆర్డర్లపై' },
    gu: { badge: 'મફત ડિલિવરી', headline: 'ઘરે મફત ડિલિવરી!', subline: '{shop} થી ₹199 ઉપરના ઓર્ડર પર' },
    bn: { badge: 'ফ্রি ডেলিভারি', headline: 'বাড়িতে ফ্রি ডেলিভারি!', subline: '{shop} থেকে ₹199 এর উপরে অর্ডারে' },
    kn: { badge: 'ಉಚಿತ ಡೆಲಿವರಿ', headline: 'ಮನೆಗೆ ಉಚಿತ ಡೆಲಿವರಿ!', subline: '{shop} ನಿಂದ ₹199 ಮೇಲಿನ ಆರ್ಡರ್‌ಗಳಿಗೆ' },
    ml: { badge: 'സൗജന്യ ഡെലിവറി', headline: 'വീട്ടിൽ സൗജന്യ ഡെലിവറി!', subline: '{shop} ൽ നിന്ന് ₹199 മുകളിലുള്ള ഓർഡറുകൾക്ക്' },
    or: { badge: 'ମାଗଣା ଡେଲିଭରି', headline: 'ଘରକୁ ମାଗଣା ଡେଲିଭରି!', subline: '{shop} ରୁ ₹199 ଉପରେ ଅର୍ଡରରେ' },
    pa: { badge: 'ਮੁਫ਼ਤ ਡਿਲਿਵਰੀ', headline: 'ਘਰ ਤੱਕ ਮੁਫ਼ਤ ਡਿਲਿਵਰੀ!', subline: '{shop} ਤੋਂ ₹199 ਤੋਂ ਉੱਪਰ ਦੇ ਆਰਡਰ ਤੇ' },
  },
  fresh: {
    en: { badge: 'FRESH TODAY', headline: 'Fresh stock has arrived!', subline: 'Vegetables · fruits · dairy at {shop}' },
    hi: { badge: 'आज ताज़ा', headline: 'ताज़ा स्टॉक आ गया है!', subline: '{shop} पर सब्ज़ियाँ · फल · डेयरी' },
    mr: { badge: 'आज ताजे', headline: 'ताजा स्टॉक आला आहे!', subline: '{shop} वर भाज्या · फळे · डेअरी' },
    ta: { badge: 'இன்று புதிது', headline: 'புதிய சரக்கு வந்துவிட்டது!', subline: '{shop} இல் காய்கறி · பழம் · பால்' },
    te: { badge: 'ఈరోజు తాజా', headline: 'తాజా సరుకు వచ్చింది!', subline: '{shop} లో కూరగాయలు · పండ్లు · పాలు' },
    gu: { badge: 'આજે તાજું', headline: 'તાજો સ્ટોક આવી ગયો!', subline: '{shop} પર શાકભાજી · ફળ · ડેરી' },
    bn: { badge: 'আজ তাজা', headline: 'তাজা স্টক এসে গেছে!', subline: '{shop} এ সবজি · ফল · দুগ্ধ' },
    kn: { badge: 'ಇಂದು ತಾಜಾ', headline: 'ತಾಜಾ ಸ್ಟಾಕ್ ಬಂದಿದೆ!', subline: '{shop} ನಲ್ಲಿ ತರಕಾರಿ · ಹಣ್ಣು · ಡೈರಿ' },
    ml: { badge: 'ഇന്ന് പുതിയത്', headline: 'പുതിയ സ്റ്റോക്ക് എത്തി!', subline: '{shop} ൽ പച്ചക്കറി · പഴം · പാൽ' },
    or: { badge: 'ଆଜି ତାଜା', headline: 'ତାଜା ଷ୍ଟକ ଆସିଗଲା!', subline: '{shop} ରେ ପନିପରିବା · ଫଳ · ଡେରୀ' },
    pa: { badge: 'ਅੱਜ ਤਾਜ਼ਾ', headline: 'ਤਾਜ਼ਾ ਸਟਾਕ ਆ ਗਿਆ!', subline: '{shop} ਤੇ ਸਬਜ਼ੀਆਂ · ਫਲ · ਡੇਅਰੀ' },
  },
  timing: {
    en: { badge: 'OPEN DAILY', headline: 'Open 7 AM – 11 PM', subline: '{shop} · order anytime on Instant Kirana' },
    hi: { badge: 'रोज़ खुला', headline: 'सुबह 7 – रात 11 खुला', subline: '{shop} · कभी भी ऑर्डर करें' },
    mr: { badge: 'रोज उघडे', headline: 'सकाळी 7 – रात्री 11 उघडे', subline: '{shop} · कधीही ऑर्डर करा' },
    ta: { badge: 'தினமும் திறந்திருக்கும்', headline: 'காலை 7 – இரவு 11', subline: '{shop} · எப்போது வேண்டுமானாலும் ஆர்டர்' },
    te: { badge: 'ప్రతిరోజూ తెరిచి', headline: 'ఉదయం 7 – రాత్రి 11', subline: '{shop} · ఎప్పుడైనా ఆర్డర్ చేయండి' },
    gu: { badge: 'રોજ ખુલ્લું', headline: 'સવારે 7 – રાત્રે 11 ખુલ્લું', subline: '{shop} · ગમે ત્યારે ઓર્ડર કરો' },
    bn: { badge: 'রোজ খোলা', headline: 'সকাল ৭ – রাত ১১ খোলা', subline: '{shop} · যেকোনো সময় অর্ডার করুন' },
    kn: { badge: 'ಪ್ರತಿದಿನ ತೆರೆದಿದೆ', headline: 'ಬೆಳಿಗ್ಗೆ 7 – ರಾತ್ರಿ 11', subline: '{shop} · ಯಾವಾಗ ಬೇಕಾದರೂ ಆರ್ಡರ್' },
    ml: { badge: 'ദിവസവും തുറന്ന്', headline: 'രാവിലെ 7 – രാത്രി 11', subline: '{shop} · എപ്പോൾ വേണമെങ്കിലും ഓർഡർ' },
    or: { badge: 'ପ୍ରତିଦିନ ଖୋଲା', headline: 'ସକାଳ 7 – ରାତି 11 ଖୋଲା', subline: '{shop} · ଯେକୌଣସି ସମୟରେ ଅର୍ଡର' },
    pa: { badge: 'ਰੋਜ਼ ਖੁੱਲ੍ਹਾ', headline: 'ਸਵੇਰੇ 7 – ਰਾਤ 11 ਖੁੱਲ੍ਹਾ', subline: '{shop} · ਕਿਸੇ ਵੀ ਵੇਲੇ ਆਰਡਰ ਕਰੋ' },
  },
  'v-announce': {
    en: { badge: 'WE ARE NOW ONLINE', headline: '{shop} is now ONLINE!', subline: 'Order on Instant Kirana — 30 min delivery' },
    hi: { badge: 'अब ऑनलाइन', headline: '{shop} अब ऑनलाइन है!', subline: 'Instant Kirana पर ऑर्डर करें — 30 मिनट डिलीवरी' },
    mr: { badge: 'आता ऑनलाइन', headline: '{shop} आता ऑनलाइन!', subline: 'Instant Kirana वर ऑर्डर करा — 30 मिनिट डिलिव्हरी' },
    ta: { badge: 'இப்போது ஆன்லைனில்', headline: '{shop} இப்போது ஆன்லைனில்!', subline: 'Instant Kirana இல் ஆர்டர் — 30 நிமிட டெலிவரி' },
    te: { badge: 'ఇప్పుడు ఆన్‌లైన్‌లో', headline: '{shop} ఇప్పుడు ఆన్‌లైన్‌లో!', subline: 'Instant Kirana లో ఆర్డర్ — 30 నిమిషాల డెలివరీ' },
    gu: { badge: 'હવે ઓનલાઇન', headline: '{shop} હવે ઓનલાઇન!', subline: 'Instant Kirana પર ઓર્ડર — 30 મિનિટ ડિલિવરી' },
    bn: { badge: 'এখন অনলাইন', headline: '{shop} এখন অনলাইনে!', subline: 'Instant Kirana তে অর্ডার — ৩০ মিনিটে ডেলিভারি' },
    kn: { badge: 'ಈಗ ಆನ್‌ಲೈನ್', headline: '{shop} ಈಗ ಆನ್‌ಲೈನ್!', subline: 'Instant Kirana ನಲ್ಲಿ ಆರ್ಡರ್ — 30 ನಿಮಿಷ ಡೆಲಿವರಿ' },
    ml: { badge: 'ഇപ്പോൾ ഓൺലൈൻ', headline: '{shop} ഇപ്പോൾ ഓൺലൈൻ!', subline: 'Instant Kirana ൽ ഓർഡർ — 30 മിനിറ്റ് ഡെലിവറി' },
    or: { badge: 'ବର୍ତ୍ତମାନ ଅନଲାଇନ', headline: '{shop} ବର୍ତ୍ତମାନ ଅନଲାଇନ!', subline: 'Instant Kirana ରେ ଅର୍ଡର — 30 ମିନିଟ ଡେଲିଭରି' },
    pa: { badge: 'ਹੁਣ ਆਨਲਾਈਨ', headline: '{shop} ਹੁਣ ਆਨਲਾਈਨ!', subline: 'Instant Kirana ਤੇ ਆਰਡਰ — 30 ਮਿੰਟ ਡਿਲਿਵਰੀ' },
  },
  'v-offer': {
    en: { badge: 'TODAY ONLY', headline: 'FLAT 20% OFF', subline: 'At {shop} — order before midnight!' },
    hi: { badge: 'सिर्फ़ आज', headline: '20% की छूट', subline: '{shop} पर — रात 12 बजे से पहले ऑर्डर करें!' },
    mr: { badge: 'फक्त आज', headline: '20% सूट', subline: '{shop} वर — रात्री 12 च्या आधी ऑर्डर करा!' },
    ta: { badge: 'இன்று மட்டும்', headline: '20% தள்ளுபடி', subline: '{shop} இல் — நள்ளிரவுக்கு முன் ஆர்டர்!' },
    te: { badge: 'ఈరోజు మాత్రమే', headline: '20% తగ్గింపు', subline: '{shop} లో — అర్ధరాత్రి లోపు ఆర్డర్ చేయండి!' },
    gu: { badge: 'ફક્ત આજે', headline: '20% છૂટ', subline: '{shop} પર — મધ્યરાત્રિ પહેલાં ઓર્ડર કરો!' },
    bn: { badge: 'শুধু আজ', headline: '২০% ছাড়', subline: '{shop} এ — মধ্যরাতের আগে অর্ডার করুন!' },
    kn: { badge: 'ಇಂದು ಮಾತ್ರ', headline: '20% ರಿಯಾಯಿತಿ', subline: '{shop} ನಲ್ಲಿ — ಮಧ್ಯರಾತ್ರಿ ಮೊದಲು ಆರ್ಡರ್!' },
    ml: { badge: 'ഇന്ന് മാത്രം', headline: '20% കിഴിവ്', subline: '{shop} ൽ — അർദ്ധരാത്രിക്ക് മുമ്പ് ഓർഡർ!' },
    or: { badge: 'କେବଳ ଆଜି', headline: '20% ଛାଡ଼', subline: '{shop} ରେ — ମଧ୍ୟରାତ୍ରି ପୂର୍ବରୁ ଅର୍ଡର!' },
    pa: { badge: 'ਸਿਰਫ਼ ਅੱਜ', headline: '20% ਛੋਟ', subline: '{shop} ਤੇ — ਅੱਧੀ ਰਾਤ ਤੋਂ ਪਹਿਲਾਂ ਆਰਡਰ!' },
  },
  'v-festive': {
    en: { badge: 'FESTIVE SPECIAL', headline: 'Celebrate with {shop}', subline: 'Festive offers live now · free delivery' },
    hi: { badge: 'त्योहार स्पेशल', headline: '{shop} के साथ मनाएँ', subline: 'फेस्टिव ऑफ़र शुरू · फ्री डिलीवरी' },
    mr: { badge: 'सणाचा खास', headline: '{shop} सोबत साजरा करा', subline: 'सणाचे ऑफर सुरू · मोफत डिलिव्हरी' },
    ta: { badge: 'பண்டிகை சிறப்பு', headline: '{shop} உடன் கொண்டாடுங்கள்', subline: 'பண்டிகை சலுகைகள் தற்போது · இலவச டெலிவரி' },
    te: { badge: 'పండుగ ప్రత్యేకం', headline: '{shop} తో జరుపుకోండి', subline: 'పండుగ ఆఫర్లు ఇప్పుడే · ఉచిత డెలివరీ' },
    gu: { badge: 'તહેવાર સ્પેશિયલ', headline: '{shop} સાથે ઉજવો', subline: 'તહેવાર ઓફર શરૂ · મફત ડિલિવરી' },
    bn: { badge: 'উৎসব স্পেশাল', headline: '{shop} এর সাথে উদযাপন করুন', subline: 'উৎসব অফার চালু · ফ্রি ডেলিভারি' },
    kn: { badge: 'ಹಬ್ಬದ ವಿಶೇಷ', headline: '{shop} ಜೊತೆ ಆಚರಿಸಿ', subline: 'ಹಬ್ಬದ ಆಫರ್ ಈಗ · ಉಚಿತ ಡೆಲಿವರಿ' },
    ml: { badge: 'ഉത്സവ സ്പെഷ്യൽ', headline: '{shop} ഒപ്പം ആഘോഷിക്കൂ', subline: 'ഉത്സവ ഓഫറുകൾ ഇപ്പോൾ · സൗജന്യ ഡെലിവറി' },
    or: { badge: 'ପର୍ବ ସ୍ପେସିଆଲ', headline: '{shop} ସହ ପାଳନ କରନ୍ତୁ', subline: 'ପର୍ବ ଅଫର ବର୍ତ୍ତମାନ · ମାଗଣା ଡେଲିଭରି' },
    pa: { badge: 'ਤਿਉਹਾਰ ਸਪੈਸ਼ਲ', headline: '{shop} ਨਾਲ ਮਨਾਓ', subline: 'ਤਿਉਹਾਰੀ ਆਫ਼ਰ ਹੁਣ · ਮੁਫ਼ਤ ਡਿਲਿਵਰੀ' },
  },
};

// ── Festival greeting headlines, by occasion id → language ──────────────────
export const FEST_GREET: Record<string, Partial<Record<Lang, string>>> = {
  diwali:       { en: 'Happy Diwali!', hi: 'दिवाली की शुभकामनाएँ!', mr: 'दिवाळीच्या शुभेच्छा!', ta: 'தீபாவளி நல்வாழ்த்துக்கள்!', te: 'దీపావళి శుభాకాంక్షలు!', gu: 'દિવાળીની શુભકામના!', bn: 'শুভ দীপাবলি!', kn: 'ದೀಪಾವಳಿ ಶುಭಾಶಯಗಳು!', ml: 'ദീപാവലി ആശംസകൾ!', or: 'ଦୀପାବଳି ଶୁଭେଚ୍ଛା!', pa: 'ਦੀਵਾਲੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  holi:         { en: 'Happy Holi!', hi: 'होली की शुभकामनाएँ!', mr: 'होळीच्या शुभेच्छा!', ta: 'ஹோலி நல்வாழ்த்துக்கள்!', te: 'హోళీ శుభాకాంక్షలు!', gu: 'હોળીની શુભકામના!', bn: 'শুভ হোলি!', kn: 'ಹೋಳಿ ಶುಭಾಶಯಗಳು!', ml: 'ഹോളി ആശംസകൾ!', or: 'ହୋଲି ଶୁଭେଚ୍ଛା!', pa: 'ਹੋਲੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  eid:          { en: 'Eid Mubarak!', hi: 'ईद मुबारक!', mr: 'ईद मुबारक!', ta: 'ஈத் முபாரக்!', te: 'ఈద్ ముబారక్!', gu: 'ઈદ મુબારક!', bn: 'ঈদ মুবারক!', kn: 'ಈದ್ ಮುಬಾರಕ್!', ml: 'ഈദ് മുബാറക്!', or: 'ଈଦ ମୁବାରକ!', pa: 'ਈਦ ਮੁਬਾਰਕ!' },
  rakhi:        { en: 'Happy Raksha Bandhan!', hi: 'रक्षाबंधन की शुभकामनाएँ!', mr: 'रक्षाबंधनाच्या शुभेच्छा!', ta: 'ரக்ஷா பந்தன் நல்வாழ்த்துக்கள்!', te: 'రక్షా బంధన్ శుభాకాంక్షలు!', gu: 'રક્ષાબંધનની શુભકામના!', bn: 'শুভ রাখী বন্ধন!', kn: 'ರಕ್ಷಾ ಬಂಧನ ಶುಭಾಶಯಗಳು!', ml: 'രക്ഷാ ബന്ധൻ ആശംസകൾ!', or: 'ରକ୍ଷା ବନ୍ଧନ ଶୁଭେଚ୍ଛା!', pa: 'ਰੱਖੜੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  independence: { en: 'Happy Independence Day!', hi: 'स्वतंत्रता दिवस की शुभकामनाएँ!', mr: 'स्वातंत्र्य दिनाच्या शुभेच्छा!', ta: 'சுதந்திர தின நல்வாழ்த்துக்கள்!', te: 'స్వాతంత్ర్య దినోత్సవ శుభాకాంక్షలు!', gu: 'સ્વતંત્રતા દિવસની શુભકામના!', bn: 'স্বাধীনতা দিবসের শুভেচ্ছা!', kn: 'ಸ್ವಾತಂತ್ರ್ಯ ದಿನದ ಶುಭಾಶಯಗಳು!', ml: 'സ്വാതന്ത്ര്യ ദിന ആശംസകൾ!', or: 'ସ୍ୱାଧୀନତା ଦିବସ ଶୁଭେଚ୍ଛା!', pa: 'ਆਜ਼ਾਦੀ ਦਿਹਾੜੇ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  republic:     { en: 'Happy Republic Day!', hi: 'गणतंत्र दिवस की शुभकामनाएँ!', mr: 'प्रजासत्ताक दिनाच्या शुभेच्छा!', ta: 'குடியரசு தின நல்வாழ்த்துக்கள்!', te: 'గణతంత్ర దినోత్సవ శుభాకాంక్షలు!', gu: 'ગણતંત્ર દિવસની શુભકામના!', bn: 'সাধারণতন্ত্র দিবসের শুভেচ্ছা!', kn: 'ಗಣರಾಜ್ಯೋತ್ಸವ ಶುಭಾಶಯಗಳು!', ml: 'റിപ്പബ്ലിക് ദിന ആശംസകൾ!', or: 'ଗଣତନ୍ତ୍ର ଦିବସ ଶୁଭେଚ୍ଛା!', pa: 'ਗਣਤੰਤਰ ਦਿਵਸ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  newyear:      { en: 'Happy New Year!', hi: 'नया साल मुबारक!', mr: 'नवीन वर्षाच्या शुभेच्छा!', ta: 'புத்தாண்டு நல்வாழ்த்துக்கள்!', te: 'నూతన సంవత్సర శుభాకాంక్షలు!', gu: 'નવા વર્ષની શુભકામના!', bn: 'শুভ নববর্ষ!', kn: 'ಹೊಸ ವರ್ಷದ ಶುಭಾಶಯಗಳು!', ml: 'നവ വത്സര ആശംസകൾ!', or: 'ନୂତନ ବର୍ଷ ଶୁଭେଚ୍ଛା!', pa: 'ਨਵੇਂ ਸਾਲ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  christmas:    { en: 'Merry Christmas!', hi: 'क्रिसमस की शुभकामनाएँ!', mr: 'नाताळच्या शुभेच्छा!', ta: 'கிறிஸ்துமஸ் நல்வாழ்த்துக்கள்!', te: 'క్రిస్మస్ శుభాకాంక్షలు!', gu: 'મેરી ક્રિસમસ!', bn: 'শুভ বড়দিন!', kn: 'ಕ್ರಿಸ್‌ಮಸ್ ಶುಭಾಶಯಗಳು!', ml: 'ക്രിസ്മസ് ആശംസകൾ!', or: 'ଶୁଭ ବଡ଼ଦିନ!', pa: 'ਕ੍ਰਿਸਮਸ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  navratri:     { en: 'Happy Navratri!', hi: 'नवरात्रि की शुभकामनाएँ!', mr: 'नवरात्रीच्या शुभेच्छा!', ta: 'நவராத்திரி நல்வாழ்த்துக்கள்!', te: 'నవరాత్రి శుభాకాంక్షలు!', gu: 'નવરાત્રિની શુભકામના!', bn: 'শুভ নবরাত্রি!', kn: 'ನವರಾತ್ರಿ ಶುಭಾಶಯಗಳು!', ml: 'നവരാത്രി ആശംസകൾ!', or: 'ନବରାତ୍ରୀ ଶୁଭେଚ୍ଛା!', pa: 'ਨਵਰਾਤਰੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  ganesh:       { en: 'Ganpati Bappa Morya!', hi: 'गणपति बाप्पा मोरया!', mr: 'गणपती बाप्पा मोरया!', ta: 'கணபதி பாப்பா மோர்யா!', te: 'గణపతి బప్పా మోర్యా!', gu: 'ગણપતિ બાપ્પા મોરિયા!', bn: 'গণপতি বাপ্পা মোরিয়া!', kn: 'ಗಣಪತಿ ಬಪ್ಪಾ ಮೋರ್ಯ!', ml: 'ഗണപതി ബാപ്പ മോര്യ!', or: 'ଗଣପତି ବାପ୍ପା ମୋର୍ୟା!', pa: 'ਗਣਪਤੀ ਬੱਪਾ ਮੋਰਯਾ!' },
  pongal:       { en: 'Happy Pongal / Sankranti!', hi: 'मकर संक्रांति की शुभकामनाएँ!', mr: 'मकर संक्रांतीच्या शुभेच्छा!', ta: 'இனிய பொங்கல்!', te: 'సంక్రాంతి శుభాకాంక్షలు!', gu: 'મકર સંક્રાંતિની શુભકામના!', bn: 'শুভ মকর সংক্রান্তি!', kn: 'ಸಂಕ್ರಾಂತಿ ಶುಭಾಶಯಗಳು!', ml: 'സംക്രാന്തി ആശംസകൾ!', or: 'ମକର ସଂକ୍ରାନ୍ତି ଶୁଭେଚ୍ଛା!', pa: 'ਮਾਘੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
  dussehra:     { en: 'Happy Dussehra!', hi: 'दशहरा की शुभकामनाएँ!', mr: 'दसऱ्याच्या शुभेच्छा!', ta: 'விஜயதசமி நல்வாழ்த்துக்கள்!', te: 'విజయదశమి శుభాకాంక్షలు!', gu: 'દશેરાની શુભકામના!', bn: 'শুভ বিজয়া দশমী!', kn: 'ದಸರಾ ಶುಭಾಶಯಗಳು!', ml: 'വിജയദശമി ആശംസകൾ!', or: 'ଦଶହରା ଶୁଭେଚ୍ଛା!', pa: 'ਦੁਸਹਿਰੇ ਦੀਆਂ ਮੁਬਾਰਕਾਂ!' },
};

const FEST_BADGE: Record<Lang, string> = {
  en: 'FESTIVE OFFER', hi: 'त्योहार ऑफ़र', mr: 'सणाचा ऑफर', ta: 'பண்டிகை சலுகை', te: 'పండుగ ఆఫర్', gu: 'તહેવાર ઓફર', bn: 'উৎসব অফার', kn: 'ಹಬ್ಬದ ಆಫರ್', ml: 'ഉത്സവ ഓഫർ', or: 'ପର୍ବ ଅଫର', pa: 'ਤਿਉਹਾਰੀ ਆਫ਼ਰ',
};

const FEST_SUB: Record<Lang, string> = {
  en: '{shop} · festive offers · free delivery',
  hi: '{shop} · त्योहार के ऑफ़र · फ्री डिलीवरी',
  mr: '{shop} · सणाचे ऑफर · मोफत डिलिव्हरी',
  ta: '{shop} · பண்டிகை சலுகைகள் · இலவச டெலிவரி',
  te: '{shop} · పండుగ ఆఫర్లు · ఉచిత డెలివరీ',
  gu: '{shop} · તહેવાર ઓફર · મફત ડિલિવરી',
  bn: '{shop} · উৎসব অফার · ফ্রি ডেলিভারি',
  kn: '{shop} · ಹಬ್ಬದ ಆಫರ್ · ಉಚಿತ ಡೆಲಿವರಿ',
  ml: '{shop} · ഉത്സവ ഓഫറുകൾ · സൗജന്യ ഡെലിവറി',
  or: '{shop} · ପର୍ବ ଅଫର · ମାଗଣା ଡେଲିଭରି',
  pa: '{shop} · ਤਿਉਹਾਰੀ ਆਫ਼ਰ · ਮੁਫ਼ਤ ਡਿਲਿਵਰੀ',
};

// ── Festival templates (gallery + auto-suggest) ─────────────────────────────
type DateSpec = { kind: 'fixed'; m: number; d: number } | { kind: 'table'; y: Record<string, string>; fb: string };
export type FestTpl = { id: string; name: string; emoji: string; palette: string; lead: number; hold: number; spec: DateSpec };

export const FESTIVALS: FestTpl[] = [
  { id: 'newyear',      name: 'New Year',     emoji: '🎉', palette: 'midnight', lead: 4, hold: 1, spec: { kind: 'fixed', m: 1, d: 1 } },
  { id: 'pongal',       name: 'Pongal',       emoji: '☀️', palette: 'saffron',  lead: 3, hold: 1, spec: { kind: 'fixed', m: 1, d: 14 } },
  { id: 'republic',     name: 'Republic Day', emoji: '🇮🇳', palette: 'sky',      lead: 4, hold: 0, spec: { kind: 'fixed', m: 1, d: 26 } },
  { id: 'holi',         name: 'Holi',         emoji: '🎨', palette: 'holi',     lead: 4, hold: 1, spec: { kind: 'table', y: { '2026': '03-04', '2027': '03-22' }, fb: '03-14' } },
  { id: 'eid',          name: 'Eid',          emoji: '🌙', palette: 'eid',      lead: 3, hold: 1, spec: { kind: 'table', y: { '2026': '03-20', '2027': '03-10' }, fb: '04-10' } },
  { id: 'rakhi',        name: 'Raksha Bandhan', emoji: '🧵', palette: 'rose',   lead: 4, hold: 1, spec: { kind: 'table', y: { '2026': '08-28', '2027': '08-17' }, fb: '08-19' } },
  { id: 'independence', name: 'Independence Day', emoji: '🇮🇳', palette: 'saffron', lead: 4, hold: 0, spec: { kind: 'fixed', m: 8, d: 15 } },
  { id: 'ganesh',       name: 'Ganesh Utsav', emoji: '🐘', palette: 'saffron',  lead: 3, hold: 3, spec: { kind: 'table', y: { '2026': '09-14', '2027': '09-04' }, fb: '09-07' } },
  { id: 'navratri',     name: 'Navratri',     emoji: '💃', palette: 'rose',     lead: 3, hold: 4, spec: { kind: 'table', y: { '2026': '10-11', '2027': '09-30' }, fb: '10-03' } },
  { id: 'dussehra',     name: 'Dussehra',     emoji: '🏹', palette: 'peach',    lead: 3, hold: 0, spec: { kind: 'table', y: { '2026': '10-20', '2027': '10-09' }, fb: '10-12' } },
  { id: 'diwali',       name: 'Diwali',       emoji: '🪔', palette: 'diwali',   lead: 5, hold: 2, spec: { kind: 'table', y: { '2026': '11-08', '2027': '10-29' }, fb: '10-31' } },
  { id: 'christmas',    name: 'Christmas',    emoji: '🎄', palette: 'forest',   lead: 6, hold: 1, spec: { kind: 'fixed', m: 12, d: 25 } },
];

// Festive palettes added to the studio (id must match FestTpl.palette).
export const FEST_PALETTES = [
  { id: 'diwali', name: 'Diwali', c1: '#4A2C73', c2: '#241338', tone: 'light' as const, accent: '#E8B23A' },
  { id: 'holi',   name: 'Holi',   c1: '#E84C8A', c2: '#9C2E8E', tone: 'light' as const, accent: '#F4D03F' },
  { id: 'eid',    name: 'Eid',    c1: '#1E7A57', c2: '#0E3D2C', tone: 'light' as const, accent: '#E8C268' },
];

const MS = 86400000;
const atNoon = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).getTime();
const festDate = (s: DateSpec, y: number) => {
  if (s.kind === 'fixed') return atNoon(y, s.m, s.d);
  const md = (s.y[String(y)] || s.fb).split('-');
  return atNoon(y, Number(md[0]), Number(md[1]));
};

/** Festival id whose window contains `date` (nearest wins), else null. */
export function occasionToday(date: Date = new Date()): string | null {
  const today = atNoon(date.getFullYear(), date.getMonth() + 1, date.getDate());
  let best: string | null = null, bestDist = Infinity;
  for (const f of FESTIVALS) {
    for (const yr of [date.getFullYear(), date.getFullYear() + 1, date.getFullYear() - 1]) {
      const t = festDate(f.spec, yr);
      if (today >= t - f.lead * MS && today <= t + f.hold * MS) {
        const d = Math.abs(today - t);
        if (d < bestDist) { best = f.id; bestDist = d; }
      }
    }
  }
  return best;
}

// ── Lookups (English fallback per field) ────────────────────────────────────
export function getTplText(id: string, lang: Lang): TplText {
  const t = TPL_TEXT[id];
  const base = (t?.[lang] ?? t?.en) as TplText | undefined;
  return base ?? { badge: '', headline: '{shop}', subline: '' };
}

export function festivalText(festId: string, lang: Lang): TplText {
  const greet = FEST_GREET[festId] ?? {};
  return {
    badge: FEST_BADGE[lang] || FEST_BADGE.en,
    headline: greet[lang] || greet.en || '',
    subline: FEST_SUB[lang] || FEST_SUB.en,
  };
}
