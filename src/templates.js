// MotionKaro — saare video templates, har ek ke saath Master Prompt wali
// puri 13-point detail: name, category, bestFor, desc, duration, size,
// visual, technique, font, voice + voiceSpeed, captions, music, hook, needs.
// Price sab par ek hi: Rs 10 per 30 sec (pro-rata) · 2 revision FREE
// (10 min tak ke video par) · bina payment koi video nahi banta.
const TEMPLATES = [
  // ================= PURANE 16 (detail ke saath) =================
  {
    name: 'Kinetic Typography', category: 'Motion Graphics Promo', bestFor: 'Reel/Shorts banane wale creators, brands',
    desc: 'Bolte hue bade animated words — sirf text ki taakat se pura video.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Saaf cream/charcoal background par bade bold words, ek premium accent colour (teal ya brass); har nayi line ke saath background ka halka shade badalta hai.',
    technique: 'Spring smooth motion se words stagger entry lete hain, voice ke saath word pop; koi frame 2 sec se zyada static nahi.',
    font: 'Bold Modern', voice: 'Hindi Male Energetic', voiceSpeed: 'Fast', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Ruko! Ye ek line tumhara pura din badal degi…',
    needs: 'Script (khud likho ya Muse likh de), bolne wale main points, logo (optional)'
  },
  {
    name: 'Icon + Infographic', category: 'Explainer', bestFor: 'Business, coaching, app/service wale',
    desc: 'Icons aur simple graphics se mushkil baat asaan karke samjhaya gaya video.',
    duration: '1 – 3 min', size: '16:9',
    visual: 'Halki cream background, bade saaf icons, ek-ek point card ki tarah aata hai; palette teal + brass + charcoal, koi neon nahi.',
    technique: 'Icons stagger se judte hain, number count-up, chhote arrow/flow animation se connection banta hai.',
    font: 'Minimal Clean', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Minimal subtitle', music: 'Corporate',
    hook: 'Sirf 3 steps me samjho, ye kaam asal me hota kaise hai…',
    needs: 'Samjhane wale points/steps ki list, logo, brand colour (agar hai)'
  },
  {
    name: 'Prize / Offer Animation', category: 'Motion Graphics Promo', bestFor: 'Shop owner, tournament host, sale/offer wale',
    desc: 'Offer aur prize ka dhamaka — amount count-up aur chamakte hue points ke saath.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Gehra charcoal background, sunehri (brass) prize rakam bade font me, confetti ki halki barsaat; premium look, neon overload nahi.',
    technique: 'Rakam 0 se count-up, har benefit beat par pop, aakhir me CTA card spring se aata hai.',
    font: 'Bold Modern', voice: 'Hindi Male Energetic', voiceSpeed: 'Fast', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Sirf aaj — jeetne ka mauka pure ₹___ tak!',
    needs: 'Offer/prize ki sahi details, last date, shop/brand ka naam aur logo, CTA (call/WhatsApp/join)'
  },
  {
    name: 'Countdown / Urgency', category: 'Motion Graphics Promo', bestFor: 'Sale, admission, match registration wale',
    desc: 'Chalti hui ghadi aur ginti ke saath deadline wala pressure style video.',
    duration: '30 sec', size: '9:16',
    visual: 'Dark charcoal plate par badi countdown ghadi, laal ki jagah premium brass highlight; time ke saath frame ka tension badhta hai.',
    technique: 'Real countdown timer, last seconds me halka screen pulse aur beat tez; CTA par freeze-frame.',
    font: 'Gaming Bold', voice: 'Hindi Male Energetic', voiceSpeed: 'Fast', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Sirf 24 ghante bache hai — uske baad ye band ho jayega!',
    needs: 'Deadline ki sahi date/time, offer details, CTA'
  },
  {
    name: 'VS / Comparison', category: 'Motion Graphics Promo', bestFor: 'Gamer, product compare, debate style creators',
    desc: 'Do cheezon ki aamne-saamne takkar — beech me badi VS ke saath.',
    duration: '30 sec – 2 min', size: '9:16',
    visual: 'Screen do hisson me bantti hai — ek taraf teal, dusri taraf brass; beech me bada VS badge, points ek-ek karke takrate hain.',
    technique: 'Split-screen slide-in, point-wise takkar par halka impact shake, aakhir me winner/verdict card.',
    font: 'Gaming Bold', voice: 'Hindi Male Energetic', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Aaj pakka faisla hoga — kaun hai asal me behtar?',
    needs: 'Dono cheezon ke naam/photo, compare wale points, verdict (ya Muse points bana de)'
  },
  {
    name: 'Shape / Geometric', category: 'Motion Graphics Promo', bestFor: 'Modern brand, tech/startup wale',
    desc: 'Saaf shapes aur morph hoti hui geometry wala stylish abstract video.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Cream background par teal/brass/charcoal shapes — gol, rekha, trikon — jo ek dusre me morph hote hain; text unhi shapes ke saath aata hai.',
    technique: 'Shape morphing, spring easing, stagger lines; har 1-2 sec me naya shape-movement.',
    font: 'Minimal Clean', voice: 'English Male Calm', voiceSpeed: 'Normal', captions: 'Minimal subtitle', music: 'Corporate',
    hook: 'Kam cheezon me bhi bada asar hota hai — dekho kaise.',
    needs: 'Brand naam, ek-line message, logo, pasandeeda rang (optional)'
  },
  {
    name: 'Explainer / Promo', category: 'Explainer', bestFor: 'Business, app, coaching, service wale',
    desc: 'Problem → Solution → Fayda → CTA — product/service samjhane wala pura promo.',
    duration: '1 – 3 min', size: '16:9',
    visual: 'Saaf cream/white scenes, har scene me ek hi baat bade text + icon ke saath; palette teal + charcoal.',
    technique: 'Scene-wise spring transitions, icons ka stagger, beech me chhota demo-style highlight, aakhir me CTA card.',
    font: 'Bold Modern', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Corporate',
    hook: 'Agar tum bhi is problem se pareshan ho, to ye video tumhare liye hai…',
    needs: 'Product/service ki details, fayde wale points, price (agar dikhana hai), logo, CTA'
  },
  {
    name: 'Card Swipe / Carousel', category: 'Motion Graphics Promo', bestFor: 'List wale content, shop, tournament schedule',
    desc: 'Ek ke baad ek slide hote hue cards — list aur options dikhane ka best style.',
    duration: '30 sec – 2 min', size: '9:16',
    visual: 'Bade saaf cards jo side se slide hoke aate hain, har card par ek photo/icon + ek line; background halka cream.',
    technique: 'Card swipe transitions, har card par number badge count-up, beat par card change.',
    font: 'Rounded Friendly', voice: 'Hindi Female Warm', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Number 3 wala to tum soch bhi nahi sakte!',
    needs: 'Cards ki list (naam + ek line), photos (agar hai), logo'
  },
  {
    name: 'Stats / Leaderboard', category: 'Motion Graphics Promo', bestFor: 'Tournament host, result/number wale channel',
    desc: 'Numbers, ranking aur badhte hue bars ke saath result wala video.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Charcoal board par bade numbers, teal/brass bars lambai me badhte hue, top-3 ke liye khaas highlight plate.',
    technique: 'Bar-grow animation, number count-up, ranking cards neeche se stagger entry.',
    font: 'Bold Modern', voice: 'Hindi Male Energetic', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Is hafte ka number 1 sunke tum hairaan reh jaoge!',
    needs: 'Sahi numbers/ranking ki list (galat data nahi chalega), naam aur photo (optional)'
  },
  {
    name: 'News / Breaking Style', category: 'News Style', bestFor: 'Update/announcement dene wale channel, page',
    desc: 'Breaking news wala look — neeche ticker, upar badi headline.',
    duration: '30 sec – 1 min', size: '16:9',
    visual: 'Saaf studio-jaisa plate, upar badi headline strip, neeche chalti hui ticker line; laal ka upyog sirf chhote highlight me, premium garnet shade.',
    technique: 'Headline slide-in, ticker continuous scroll, beech me ek "badi baat" wala zoom card.',
    font: 'Bold Modern', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Corporate',
    hook: 'Abhi-abhi ki sabse badi khabar — seedha tumhare liye!',
    needs: 'Khabar/update ka sahi text (galat khabar nahi chalegi), photo (agar hai), channel ka naam'
  },
  {
    name: 'Story Scene Animation', category: 'Story / Kahani', bestFor: 'Kahani wale YouTube channel, kids story',
    desc: 'Scene-scene badalti hui animated kahani — har scene me movement ke saath.',
    duration: '3 – 10 min', size: '16:9',
    visual: 'Har scene ke liye alag illustrated plate, halka parallax — aage ki cheez zyada hilti hai, peeche wali kam; rang kahani ke mood ke hisab se.',
    technique: '2D sprite movement, camera ka slow pan/zoom, scene seams par naya scene purane ko dhakel ke aata hai (dark gap nahi).',
    font: 'Hindi Devanagari', voice: 'Hindi Female Warm', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Calm',
    hook: 'Ek chhote se gaon me, ek aisi kahani shuru hui jo sab badal degi…',
    needs: 'Kahani/script (khud likho ya Muse likh de), characters ke naam, channel ka naam'
  },
  {
    name: 'Photo Animation (Ken Burns)', category: 'Motion Graphics Promo', bestFor: 'Vlog, travel, photo wale page, yaadein',
    desc: 'Tumhari photos par slow zoom-pan movement ke saath jeevant video.',
    duration: '30 sec – 3 min', size: '9:16',
    visual: 'Photos full-frame, har photo par dheema zoom ya side-pan; beech me chhoti caption lines, halka film grade.',
    technique: 'Ken Burns zoom/pan har photo par, beat par photo change, aakhir me saari photos ka collage card.',
    font: 'Cinematic', voice: 'Hindi Female Warm', voiceSpeed: 'Slow', captions: 'Minimal subtitle', music: 'Calm',
    hook: 'Ye photos sirf tasveerein nahi, ek poori kahani hai…',
    needs: 'Apni photos (kam se kam 5-6), bolne wali lines ya Muse se likhwana hai to topic, music pasand (optional)'
  },
  {
    name: 'Whiteboard / Doodle', category: 'Explainer', bestFor: 'Teacher, coaching, samjhane wale channel',
    desc: 'Safed board par haath se banta hua drawing-style explainer.',
    duration: '1 – 5 min', size: '16:9',
    visual: 'Saaf white board, kaale sketch-style drawings jo line-by-line bante hain, zaroori shabdon par halka brass highlight.',
    technique: 'Draw-on animation — har drawing voice ke saath banti hai, galat hissa mitke sahi banta hai wala natural feel.',
    font: 'Handwritten', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Minimal subtitle', music: 'Calm',
    hook: 'Is topic ko aaj itna asaan bana dunga ki kabhi nahi bhoologe!',
    needs: 'Topic aur samjhane wale points, script (khud ya Muse likh de)'
  },
  {
    name: 'Quote / Shayari / Lyric', category: 'Quote / Shayari', bestFor: 'Shayari page, status wale, gaane ke lyric page',
    desc: 'Ek-ek line dheeme se aati hui — quote, shayari ya gaane ke bol wala reel.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Gehra saaf background, beech me badi khoobsurat lines ek-ek karke fade/slide hoti hui, halka grain.',
    technique: 'Line-by-line reveal voice ke saath sync, aakhri line par halka zoom aur hold.',
    font: 'Cinematic', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Emotional',
    hook: 'Kuch lines dil ko seedha chhoo jaati hai…',
    needs: 'Quote/shayari/lyric ki lines (apni likhi ya purani mashhoor — copyright wale gaane ke bol nahi), page ka naam'
  },
  {
    name: 'Logo Reveal / Intro-Outro', category: 'Branding', bestFor: 'Har channel/business jise apna intro chahiye',
    desc: 'Tumhare logo ka 5-10 sec ka premium intro sting — har video ki pehchan.',
    duration: '30 sec (intro 5-10 sec + variations)', size: '16:9',
    visual: 'Dark ya cream plate par logo shapes se judke banta hai, halki chamak sweep ke saath; ek premium accent colour.',
    technique: 'Logo ke hisson ka stagger assembly, light sweep, chhota sa sound-hit ke saath freeze.',
    font: 'Bold Modern', voice: 'No Voiceover — Music Only', voiceSpeed: 'Normal', captions: 'No captions', music: 'Corporate',
    hook: '(Sirf music aur logo ki entry — bolne wali hook line nahi hoti)',
    needs: 'Logo file (PNG), brand naam, pasandeeda rang (optional)'
  },
  {
    name: 'Map / Location', category: 'Explainer', bestFor: 'Travel, jagah ki kahani, local business',
    desc: 'Map par pin girta hua aur route banti hui — jagah samjhane wala video.',
    duration: '30 sec – 2 min', size: '16:9',
    visual: 'Saaf map-style plate, jagah par pin drop, do jagahon ke beech route line banti hui, beech-beech me jagah ki photos.',
    technique: 'Pin-drop bounce, route draw-on, camera map par smooth pan/zoom.',
    font: 'Minimal Clean', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Calm',
    hook: 'Ye jagah map par chhoti dikhti hai, par iski kahani bahut badi hai…',
    needs: 'Jagah ke naam, route ke points, photos (agar hai)'
  },

  // ================= BATCH A — HORROR VIDEO (10) =================
  {
    name: 'Andheri Kahani — Horror Long Story', category: 'Horror Video', bestFor: 'Horror kahani wale YouTube channel',
    desc: 'Ek original protagonist ke saath puri animated horror kahani — shuru me hook, aakhir me Sach / Lok-katha / Ansuljha verdict.',
    duration: '5 – 10 min', size: '16:9',
    visual: 'Dark premium grade — gehra charcoal aur fiki chaandni wale rang, har scene illustrated plate, kone me halka vignette aur grain; koi neon nahi.',
    technique: 'Slow zoom aur halka parallax har scene par, dhund (fog) ka dheema behta hua layer, jump-scare cut sirf ek sahi jagah, aakhir me verdict card.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'उस रात के बाद, वो फिर कभी उस रास्ते से नहीं गुज़रा…',
    needs: 'Kahani ka topic/jagah (script Muse likh dega ya apna do), protagonist ka naam (ya Muse original naam rakhega), channel ka naam. Note: kahani ke saath chhota disclaimer bhi lagta hai; koi copyright character nahi, saare character original hote hain.'
  },
  {
    name: '60 Second Darr — Horror Shorts', category: 'Horror Video', bestFor: 'Horror Shorts/Reels wale creator',
    desc: 'Sirf 30-60 sec me ek chhoti si darawani kahani — pehle 3 sec me hook, aakhir me jhatka.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Vertical dark frame, ek hi jagah ka mahaul, achaanak badalta hua rang aakhri pal me; Devanagari text bade aksharon me.',
    technique: 'Tez hook entry, beech me slow zoom se badhta hua sannata, aakhir me ek hi impact cut/shake.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'रात के 2 बजे, उसके फोन पर उसी का नंबर से कॉल आया…',
    needs: 'Ek-line wali kahani ka idea (ya Muse bana de), channel ka naam/username (watermark ke liye)'
  },
  {
    name: 'Bhootiya Jagah Ka Sach — Haunted Place Explainer', category: 'Horror Video', bestFor: 'Haunted jagah/kile par video banane wale channel',
    desc: 'Kisi mashhoor darawani jagah ki kahani — kya sach hai, kya lok-katha hai, dono alag-alag saaf bataya jayega.',
    duration: '3 – 5 min', size: '16:9',
    visual: 'Jagah ki illustrated plates aur map-style shuruaat, dark grade, beech me "Sach" aur "Lok-Katha" ke alag rang wale card.',
    technique: 'Map pin se jagah tak zoom, plates par slow Ken Burns, daave wali baat par ruk ke highlight card.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'इस जगह के बारे में लोग जो कहते हैं… उसका आधा भी सच नहीं है।',
    needs: 'Jagah ka naam (script Muse research karke likhega — bina record wale number/daave nahi jode jayenge), channel ka naam'
  },
  {
    name: 'Darr Wale Facts — Horror Facts Video', category: 'Horror Video', bestFor: 'Facts Shorts banane wale creator',
    desc: 'Ek ke baad ek darawane facts — har fact ke saath badalta hua dark visual aur word-sync caption.',
    duration: '1 – 2 min', size: '9:16',
    visual: 'Har fact par alag dark plate — purani haveli, sannata wala jungle, band ghadi; bade Devanagari shabd voice ke saath highlight.',
    technique: 'Word-by-word caption highlight, har fact par beat-cut, aakhri fact par sabse bada zoom-hold.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Energetic', voiceSpeed: 'Normal', captions: 'Word-by-word highlight', music: 'Horror-Dark',
    hook: 'Fact number 3 सुनकर तुम्हारी नींद उड़ जाएगी…',
    needs: 'Facts ki list (ya topic do, Muse original facts likhega — jhoothe number/daave nahi), channel ka naam'
  },
  {
    name: 'Rakshak vs Darr — VS Horror Story', category: 'Horror Video', bestFor: 'Horror story series wale channel',
    desc: 'Tumhara Rakshak banam tumhara sabse bada Darr — spinner intro ke baad takkar wali animated kahani, aakhir me twist.',
    duration: '2 – 3 min', size: '9:16',
    visual: 'Shuru me ghumta hua spinner — Rakshak ke liye teal, Darr ke liye gehra garnet; kahani dark plates par, takkar wale scene me dono rang aamne-saamne.',
    technique: 'Spinner intro animation, 4-5 sec ke shots, takkar par claw/light effects aur camera shake, aakhir me twist reveal card.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'आज तुम्हारा रक्षक भिड़ेगा… तुम्हारे सबसे बड़े डर से।',
    needs: 'Rakshak aur Darr ki jodi (list se chuno ya Muse original jodi banaye — copyright character nahi), jagah/setting, channel ka naam'
  },
  {
    name: 'Aahat Wala Intro — Horror Intro Sting', category: 'Horror Video', bestFor: 'Horror channel jise apna darawana intro chahiye',
    desc: '5-10 sec ka darawana channel intro — dhund, saaya aur channel ke naam ke saath.',
    duration: '30 sec (intro 5-10 sec + variations)', size: '16:9',
    visual: 'Kaale plate par dheere se ubharta hua saaya, dhund ke peeche se channel ka naam khoon-laal ki jagah premium garnet chamak ke saath.',
    technique: 'Fog reveal, aksharon ka ek-ek karke jalna-bujhna, aakhir me halka sa jhatka aur sannata.',
    font: 'Hindi Devanagari', voice: 'No Voiceover — Music Only', voiceSpeed: 'Normal', captions: 'No captions', music: 'Horror-Dark',
    hook: '(Sirf dhund, saaya aur music — bolne wali hook nahi hoti)',
    needs: 'Channel ka naam, logo (agar hai), 9:16 version bhi chahiye to batao'
  },
  {
    name: 'Aadhi Raat Ki Kahani — Midnight Horror Narration', category: 'Horror Video', bestFor: 'Sunane wali horror kahani (audio-focus) wale channel',
    desc: 'Kam cuts, zyada sannata — gambheer awaaz me sunai jaane wali kahani, plates par bas dheema zoom.',
    duration: '3 – 5 min', size: '16:9',
    visual: 'Har hisse ke liye ek hi gehri plate — chaandni, band khidki, purana kamra; rang bahut gehre, movement naam-matra ka.',
    technique: 'Bahut slow Ken Burns zoom, lambe holds, scene badalne par sirf fade — dar mahaul se banta hai, jhatkon se nahi.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'घड़ी में ठीक बारह बजे थे… और दरवाज़ा अपने आप खुल गया।',
    needs: 'Kahani/script (apna do ya topic do, Muse likh dega), channel ka naam'
  },
  {
    name: 'Haveli Ka Saaya — Animated Horror Kahani', category: 'Horror Video', bestFor: 'Animated horror story wale channel',
    desc: 'Ek naam wale protagonist aur ek original saaye ke saath puri animated kahani — bachon wali cartoon nahi, gambheer horror.',
    duration: '5 – 10 min', size: '16:9',
    visual: 'Purani haveli ke illustrated scenes, saaya har scene me thoda aur paas; palette charcoal, fiki peeli roshni aur garnet highlight.',
    technique: '2D character sprite movement, saaye ka glide-in, baalon/cheezon ka lunge effect takkar wale scene me, camera shake sirf climax par.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'हवेली का वो कमरा 40 साल से बंद था… फिर उस रात, अंदर से दस्तक आई।',
    needs: 'Kahani ka idea/setting (characters bilkul original — protagonist ka naam Muse rakhega ya tum do), channel ka naam. Note: disclaimer lagta hai.'
  },
  {
    name: 'Sach Ya Lok-Katha? — Horror Verdict Video', category: 'Horror Video', bestFor: 'Horror + sach-jhooth par video banane wale channel',
    desc: 'Pehle poori darawani kahani, aakhir ke hisse me saaf verdict — Sach, Lok-katha ya Ansuljha.',
    duration: '2 – 3 min', size: '16:9',
    visual: 'Kahani wale hisse me dark plates, verdict wale hisse me saaf plate par bada faisla-stamp jaisa card — teeno verdict ke alag rang.',
    technique: 'Kahani me slow zoom aur fog, verdict par ruk ke bada card spring se aata hai, sabse aakhir me ek-line ka sawaal.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'कहानी सुनने के बाद तुम खुद फैसला करना — ये सच था… या सिर्फ़ एक लोक-कथा?',
    needs: 'Kahani/jagah ka naam (script Muse likhega, bina record wale daave nahi), channel ka naam. Note: disclaimer lagta hai.'
  },
  {
    name: 'Darr Ka Teaser — Horror Trailer / Teaser', category: 'Horror Video', bestFor: 'Apni horror video/series ka promo karne wale creator',
    desc: 'Apni aane wali horror video ka 30-60 sec ka darawana teaser — bina kahani khole, sirf mahaul aur ek jhatka.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Tez badalte hue dark jhalak-shots, beech me bade Devanagari shabdon me tareekh/naam, aakhir me ek jump-scare cut.',
    technique: 'Montage burst par dheema sannata, ek sahi jagah impact shake, aakhir me title card hold.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'इस बार… वो वापस आ रहा है।',
    needs: 'Video/series ka naam, release date (agar hai), 2-3 jhalak wale scene ka idea ya purani video ka link'
  },

  // ================= BATCH B — RESEARCH WALE 14 =================
  {
    name: 'Cinematic Film Look Video', category: 'Motion Graphics Promo', bestFor: 'Premium feel chahne wale brand/creator',
    desc: 'Kisi bhi promo ya reel par film jaisa finish — colour grade, halki grain aur vignette ke saath.',
    duration: '30 sec – 3 min', size: '9:16',
    visual: 'Gehre, santulit rang — charcoal shadows, garam highlights; kone me halka vignette, poori film par bareek grain.',
    technique: '5-layer look — background, assets, graphics, colour grade, phir grain+vignette; spring easing wale entrances, tez exits.',
    font: 'Cinematic', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Minimal subtitle', music: 'Calm',
    hook: 'Kuch cheezein sirf dikhti nahi… mehsoos hoti hai।',
    needs: 'Video ka topic/script, apni footage/photos (agar hai), logo'
  },
  {
    name: 'Bolti Caption Video (Word-Sync)', category: 'Motion Graphics Promo', bestFor: 'Faceless channel, footage par video banane wale',
    desc: 'Voice ke har shabd ke saath caption highlight hota hai — bina chehra dikhaye pakadne wala video.',
    duration: '30 sec – 3 min', size: '9:16',
    visual: 'Neeche bade saaf captions, bol raha shabd brass rang me chamakta hai; background me footage ya saaf plates.',
    technique: 'Word-by-word caption sync (script ke timing se), har naye jumle par halka scene badlav.',
    font: 'Bold Modern', voice: 'Hindi Male Energetic', voiceSpeed: 'Normal', captions: 'Word-by-word highlight', music: 'Energetic',
    hook: 'Ek-ek shabd dhyaan se sunna — aakhir wala sabse bada hai!',
    needs: 'Script (timing ke liye zaroori — apna do ya Muse likh de), footage/photos (agar hai)'
  },
  {
    name: 'Footage Par Motion Edit', category: 'Motion Graphics Promo', bestFor: 'Vlogger, apni video/photos rakhne wale customer',
    desc: 'Tumhari apni video/photos par animated text, transitions aur polish — footage wahi, look bilkul naya.',
    duration: '30 sec – 5 min', size: '9:16',
    visual: 'Tumhari footage full-frame, uspar saaf animated titles aur lower-third cards; grade halka sa sudhra hua.',
    technique: 'B-roll style cuts, scene seams par push transition (dark gap nahi), zaroori jagah slow zoom.',
    font: 'Bold Modern', voice: "Customer's Own Voice", voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Energetic',
    hook: '(Tumhari footage ki pehli jhalak hi hook hoti hai — alag line nahi)',
    needs: 'Apni video clips/photos (Drive link), kya highlight karna hai uski list, logo (optional)'
  },
  {
    name: 'Product Launch Film (Beat Par)', category: 'Product Launch', bestFor: 'Naya product/course/app launch karne wale',
    desc: 'Launch film jisme har cut aur text music ki beat par padta hai — Problem → Solution → Demo → CTA.',
    duration: '30 sec – 2 min', size: '9:16',
    visual: 'Saaf premium plates, product ki jhalak beat par badalti hui; palette brand ke rang par, neon nahi.',
    technique: 'Beat grid par shot planning, spring entrances, aakhir me CTA card beat ke sabse bade point par.',
    font: 'Bold Modern', voice: 'Hindi Male Energetic', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Jis cheez ka tum intezaar kar rahe the… wo aa gayi hai!',
    needs: 'Product ki details, photos/screens (apne bheje hue), launch date/offer, logo, CTA'
  },
  {
    name: 'Jitter Wala Hand-Made Animation', category: 'Motion Graphics Promo', bestFor: 'Fun brand, cartoon-style content wale',
    desc: 'Halki steppy, haath ke bane jaisi playful animation — lines me boil effect, moves me snap.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Cream kagaz jaisa background, haath se bane hue lagne wale shapes aur characters, rang garam aur dostana.',
    technique: 'On-twos steppy timing (har dusre frame par movement), line-boil jitter, motion blur ke saath snap moves.',
    font: 'Handwritten', voice: 'Hindi Female Warm', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Ye wala video thoda tedha hai… par dil ka seedha!',
    needs: 'Topic/script, character ya cheezon ke naam, logo (optional)'
  },
  {
    name: 'App / Website Demo Film', category: 'Product Launch', bestFor: 'App/website wale founder, SaaS',
    desc: 'Tumhare bheje hue app/website screens ke saath morphing, cursor-driven demo film.',
    duration: '30 sec – 2 min', size: '16:9',
    visual: 'Screens saaf plates par ek se dusre me morph hote hue, cursor sahi button/feature par ruk ke highlight karta hai.',
    technique: 'Screen morph transitions, cursor-driven focus zoom, feature points beat par stagger.',
    font: 'Minimal Clean', voice: 'English Male Calm', voiceSpeed: 'Normal', captions: 'Minimal subtitle', music: 'Corporate',
    hook: 'Sirf ek tap — aur tumhara kaam ho gaya। Dekho kaise:',
    needs: 'Apne app/website ke screens ya link, dikhane wale 3-4 features ki list, logo'
  },
  {
    name: 'Montage Burst Promo', category: 'Gaming Video', bestFor: 'Gaming, sports, event promo',
    desc: 'Tez chhote shots ki burst aur impact shake — energy se bhara promo.',
    duration: '30 sec – 1 min', size: '9:16',
    visual: 'Har 1-2 sec me naya shot, bade bold shabdon ke flash card, rang premium charcoal + brass.',
    technique: 'Montage bursts, har bade point par impact shake, counter kabhi rukta nahi — hamesha chalta rehta hai.',
    font: 'Gaming Bold', voice: 'Hindi Male Energetic', voiceSpeed: 'Fast', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'Taiyaar ho jao — ye wala alag level ka hai!',
    needs: 'Shots ke liye photos/clips ya topic, main points, event/match ki details'
  },
  {
    name: 'Game Trailer Style Video', category: 'Gaming Video', bestFor: 'Gamer, tournament host, game page',
    desc: 'Game ya tournament ka trailer-jaisa promo — cinematic cuts aur beat par sync.',
    duration: '30 sec – 2 min', size: '9:16',
    visual: 'Gehre cinematic plates, bade impact shabdon ke card, jeet/inaam wale pal sabse chamakdar; neon overload nahi.',
    technique: 'Beat-sync cutting (har cut taal par), scene seams par push transition, climax par slow-motion hold.',
    font: 'Gaming Bold', voice: 'Hindi Male Energetic', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Energetic',
    hook: 'इस बार मैदान में सिर्फ़ एक ही नाम गूँजेगा…',
    needs: 'Game/tournament ka naam, prize/date ki sahi details, apni gameplay clips ya photos (agar hai), logo'
  },
  {
    name: 'Slow Cinematic Film', category: 'Motion Graphics Promo', bestFor: 'Premium/luxury brand, shaadi, hotel, jewellers',
    desc: 'Dheemi pacing, lambe holds, kam lekin bhaari shots — mehengi feel wala film.',
    duration: '1 – 3 min', size: '16:9',
    visual: 'Garam, gehre rang; har shot ruk ke saans leta hai; text bahut kam, bade aur saaf.',
    technique: 'Lambe holds, bahut slow zoom, scene badlav sirf fade/push se — koi jaldbazi nahi.',
    font: 'Cinematic', voice: 'Hindi Female Warm', voiceSpeed: 'Slow', captions: 'Minimal subtitle', music: 'Calm',
    hook: 'Kuch pal… bas ruk ke mehsoos karne ke liye hote hai।',
    needs: 'Brand/jagah ki photos ya clips, ek-line wala sandesh, logo'
  },
  {
    name: 'Beat-Sync Music Cut', category: 'Music / Beat', bestFor: 'Dance, music, event, shaadi highlights',
    desc: 'Tumhare diye hue gaane ki taal par har cut — video poora gaane ke saath nachta hai.',
    duration: '30 sec – 3 min', size: '9:16',
    visual: 'Clips/photos gaane ke beat par badalte hue, bade beat par sabse bada moment; halka grade.',
    technique: 'Gaane ka beat grid nikaal ke usi par cutting (3 frame se zyada idhar-udhar nahi), chorus par montage burst.',
    font: 'Bold Modern', voice: 'No Voiceover — Music Only', voiceSpeed: 'Normal', captions: 'No captions', music: 'Energetic',
    hook: '(Gaane ki sabse badi beat hi hook hai — alag voice nahi hoti)',
    needs: 'Gaana (apna/original ya jiska adhikar tumhare paas hai — copyright gaana apni jimmedari par), clips/photos'
  },
  {
    name: 'Paper Collage Explainer (Vox Style)', category: 'Explainer', bestFor: 'Facts, news-type explainer, education',
    desc: 'Kagaz ke cut-out tukde jud-jud ke scene banta hai — dekhte hi samajh aane wala explainer.',
    duration: '1 – 3 min', size: '16:9',
    visual: 'Akhbaar/kagaz jaisi texture wala background, rang-birange par premium shade wale cut-out pieces, haath ke bane jaisi kinari.',
    technique: 'Pieces ek-ek karke girke/judke scene banta hai, zaroori tukde par halka bounce aur highlight.',
    font: 'Rounded Friendly', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Calm',
    hook: 'Is baat ko aaj kagaz ke tukdon me tod ke samjhate hai…',
    needs: 'Topic aur points (script Muse likh dega ya apna do), logo (optional)'
  },
  {
    name: 'Isometric Diagram Explainer', category: 'Explainer', bestFor: 'Technical, machine/process, coaching',
    desc: 'Machine ya process ko isometric drawing me chalte hue samjhaya gaya explainer.',
    duration: '1 – 3 min', size: '16:9',
    visual: 'Saaf halke background par tedhe (isometric) drishya me bane hisse, har hissa number ke saath; palette teal + brass + grey.',
    technique: 'Hisse ek-ek karke judte hain, andar ka flow teer (arrow) se chalta hua dikhta hai, har step par camera halka ghoomta hai.',
    font: 'Minimal Clean', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Minimal subtitle', music: 'Corporate',
    hook: 'Ye machine andar se kaam kaise karti hai — aaj andar jaake dekhte hai!',
    needs: 'Process/machine ke steps ki list ya photo, samjhane wale points'
  },
  {
    name: 'One-Take Kahani Video', category: 'Story / Kahani', bestFor: 'Alag look chahne wale brand/creator',
    desc: 'Ek hi visual idea shuru se aakhir tak bina cut ke badalta rehta hai — yaad reh jaane wala promo.',
    duration: '30 sec – 2 min', size: '9:16',
    visual: 'Ek hi shape/cheez jo har baat ke saath morph hoti hai; background dheere-dheere rang badalta hai, koi cut nahi.',
    technique: 'Continuous morph animation, camera ek hi slow movement me rehta hai, baatein usi badlav ke saath aati hain.',
    font: 'Minimal Clean', voice: 'Hindi Female Warm', voiceSpeed: 'Normal', captions: 'Minimal subtitle', music: 'Calm',
    hook: 'Is video me ek bhi cut nahi hai… phir bhi sab badal jayega।',
    needs: 'Ek main idea/cheez jo poori film chale, bolne wale points, logo (aakhir me)'
  },
  {
    name: 'Lambi Video Se Shorts Pack', category: 'Editing Service', bestFor: 'Podcast, lambi video wale YouTuber',
    desc: 'Tumhari lambi video se sabse mazedaar hisse kaat ke captioned 9:16 Shorts/Reels bana ke denge.',
    duration: 'Per Short 30 sec – 1 min (pack: 5 / 10 Shorts)', size: '9:16',
    visual: 'Bolne wale ka frame upar, neeche bade word-sync captions; har Short ke shuru me hook wala text card.',
    technique: 'Sannate wale hisse kaat ke tez pacing, word-sync captions, har Short alag hook ke saath kata jata hai.',
    font: 'Bold Modern', voice: "Customer's Own Voice", voiceSpeed: 'Normal', captions: 'Word-by-word highlight', music: 'No Music',
    hook: '(Har Short ki pehli line hi uska hook hoti hai — lambi video se chuni hui)',
    needs: 'Apni lambi video ka link/file, kitne Shorts chahiye (5 ya 10), channel ka naam'
  },
  {
    name: 'What-If Animated Kahani Reel (Aap Wale Style)', category: 'Animated Story', bestFor: 'Story, facts aur entertainment creators jo series chalana chahte hai',
    desc: '"Maan lo aap..." se shuru hone wali second-person animated kahani — viewer hi hero hai, numbered problems ke saath din-b-din aage badhti story, aur aakhir me do bade choices; Part 2 comment-wale choice par banta hai.',
    duration: '60 – 90 sec', size: '9:16',
    visual: 'Saaf flat rangon wale simple scenes, bade expressive characters, Hindi Devanagari captions; screen par Problem counter (Problem 1, 2, 3...) aur Day counter (Day 1, Day 2...) ke saaf overlay; palette cream + teal + charcoal, premium look, koi neon nahi.',
    technique: '2D sprite/stick-style character animation, har problem par naya scene cut, beech me count-up aur status animation (din, bachi hui cheezein, score), aakhir me do bade choice cards ke saath freeze-frame — Part 2 comment-wale choice par banta hai; kahani ke aakhir me fictional-story disclaimer card aata hai.',
    font: 'Bold Modern', voice: 'Hindi Male Calm', voiceSpeed: 'Normal', captions: 'Bold burned-in', music: 'Calm',
    hook: 'Maan lo aapko ek din ke liye invisible hone ki power mil gayi…',
    needs: 'What-if wala situation/topic (ya "Muse likh de" — kahani hum bana denge), aakhir ke do choices agar tumhare paas hai (warna hum bana denge), channel ka naam/logo (optional). Note: video ke aakhir me disclaimer aata hai — "Poori kahani kalpanik hai"'
  },
  {
    name: 'Stick Figure Horror Kahani (Raat Wala Style)', category: 'Horror Story', bestFor: 'Horror story Reels wale creator, lok-katha sunane wale channel',
    desc: 'First-person horror kahani — "mere saath jo hua..." wale andaaz me shuru hoti hai; ek minimalist stick-figure hero har scene me khud kahani jeeta hai, aur lok-katha wale vishwas ke saath dheere-dheere darr badhta hai.',
    duration: '60 – 90 sec', size: '9:16',
    visual: 'Minimalist flat stick-figure character — gol sir, simple rang wala shareer, patli baahein-taangein — jo har scene me khud acting karta hai (chalta, rukta, peeche mud ke dekhta hai); peeche flat silhouette backgrounds: sunset wali chhat, gaon ka ghar, raat ki sunsaan gali; dark moody grade aur halka circular vignette; pehle frame par HUGE bold Devanagari title text, moti kaali outline ke saath (safed + laal lines).',
    technique: 'Scene-by-scene slow build — har scene me character ka naya action, camera halka slow push-in; hook wala bada title pehle frame ko cover karta hai; aakhir me dara hua chehra/aankhon ka creepy close-up zoom jahan kahani rukti hai; lok-katha disclaimer card aakhir me aata hai.',
    font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow', captions: 'Bold burned-in', music: 'Horror-Dark',
    hook: 'कहते हैं, रात को पीपल के पेड़ के नीचे नाम नहीं लेना चाहिए…',
    needs: 'Apni lok-katha ya ghatna ka topic (ya "Muse likh de" — kahani hum bana denge), gaon/jagah ka mahaul agar koi khaas hai, channel ka naam. Note: video lok-katha ke roop me pesh hoti hai aur aakhir me disclaimer lagta hai.'
  }
];
module.exports = TEMPLATES;
