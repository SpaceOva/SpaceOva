const STORAGE = { theme: "spaceova-theme", language: "spaceova-language" };

const translations = {
  "Home":"الرئيسية","Projects":"المشاريع","Journal":"المجلة","Skills":"المهارات","Tools":"الأدوات","Technology Lab":"مختبر التقنيات","UI/UX Lab":"مختبر UI/UX","Dashboard":"لوحة التحكم","Workspace":"مساحة العمل","Community":"المجتمع","About":"من نحن","Contact":"تواصل",
  "EXPLORE":"استكشف","PREFERENCES":"التفضيلات","Search SpaceOva":"ابحث في SpaceOva","Search...":"بحث...",
  "Appearance":"المظهر","Language":"اللغة","Scroll to top":"العودة للأعلى","My profile":"ملفي الشخصي","Admin access":"دخول الإدارة",
  "Sign in":"تسجيل الدخول","Create account":"إنشاء حساب","No results":"لا توجد نتائج","Back to top ↑":"العودة للأعلى ↑",
  "Your private universe":"مساحتك الخاصة","My Workspace":"مساحة عملي","Projects, tasks and notes — synced to your SpaceOva account.":"المشاريع والمهام والملاحظات — متزامنة مع حسابك في SpaceOva.",
  "Dashboard ↗":"لوحة التحكم ↗","PUBLIC IDENTITY":"هويتك العامة","Your community profile":"ملفك في المجتمع","Choose how other explorers see you in the community.":"اختر كيف يراك المستكشفون الآخرون في المجتمع.",
  "Display name":"الاسم المعروض","Username":"اسم المستخدم","Short bio":"نبذة قصيرة","A few words about you…":"بضع كلمات عنك…","Show my profile publicly":"اجعل ملفي عاماً","Save profile":"حفظ الملف الشخصي",
  "01 / BUILD":"01 / البناء","My projects":"مشاريعي","Project name":"اسم المشروع","A new idea…":"فكرة جديدة…","Description":"الوصف","What are you building?":"ماذا تبني؟","Status":"الحالة","Active":"نشط","Paused":"متوقف مؤقتاً","Completed":"مكتمل","Public project":"مشروع عام","Create project +":"إنشاء مشروع +",
  "02 / EXECUTE":"02 / التنفيذ","My tasks":"مهامي","Task":"المهمة","What needs to get done?":"ما الذي يجب إنجازه؟","Due date":"تاريخ الاستحقاق","Add task +":"إضافة مهمة +",
  "03 / CAPTURE":"03 / التدوين","Private notes":"ملاحظات خاصة","Only you can read these notes.":"أنت وحدك تستطيع قراءة هذه الملاحظات.","Note title":"عنوان الملاحظة","Untitled note":"ملاحظة بلا عنوان","Content":"المحتوى","Capture an idea, plan or reminder…":"سجّل فكرة أو خطة أو تذكيراً…","Save note":"حفظ الملاحظة","New note":"ملاحظة جديدة",
  "Community":"المجتمع","THE EXPLORERS NETWORK":"شبكة المستكشفين","A place to share what you're making, discover creators and exchange ideas.":"مكان لمشاركة أعمالك واكتشاف المبدعين وتبادل الأفكار.",
  "What's orbiting in your mind?":"ما الفكرة التي تدور في ذهنك؟","Your post":"منشورك","Share a project update, question or idea…":"شارك تحديثاً عن مشروع أو سؤالاً أو فكرة…","Publish to community ↗":"انشر في المجتمع ↗",
  "LIVE FROM THE COMMUNITY":"مباشرة من المجتمع","Recent posts":"أحدث المنشورات","Refresh":"تحديث","MEET THE PEOPLE":"تعرّف على الأعضاء","Explorers":"المستكشفون","JOIN THE ORBIT":"انضم إلى المدار","Have something to share?":"هل لديك شيء لتشاركه؟","Sign in or create an account to publish updates and join the community.":"سجّل الدخول أو أنشئ حساباً لنشر التحديثات والانضمام إلى المجتمع.","Join SpaceOva ↗":"انضم إلى SpaceOva ↗",
  "Home ↗":"الرئيسية ↗","Community ↗":"المجتمع ↗","Workspace ↗":"مساحة العمل ↗",
  "Meet the creator":"تعرّف على المبدع","More about me ↓":"المزيد عني ↓","Curiosity first":"الفضول أولاً","Room to create":"مساحة للإبداع","Always exploring":"استكشاف مستمر",
  "INDEPENDENT CREATOR • DIGITAL EXPLORER":"مبدع مستقل • مستكشف رقمي","Ideas become":"الأفكار تصبح","infinite worlds.":"عوالم لا نهائية.",
  "A personal universe where technology, creativity and curiosity meet. Welcome to SpaceOva.":"مساحة شخصية يلتقي فيها عالم التقنية والإبداع والفضول. أهلاً بك في SpaceOva.",
  "THE CREATOR BEHIND THE ORBIT":"المبدع خلف هذا العالم","Hello, I'm Aban":"مرحباً، أنا أبان","I'm Aban Ahmed Mohamed, a full-stack developer who started exploring programming at the age of 10. I enjoy turning curious ideas into useful digital experiences and continuously learning beyond the familiar.":"أنا أبان أحمد محمد، مطور Full-Stack بدأت استكشاف البرمجة في سن العاشرة. أحب تحويل الأفكار إلى تجارب رقمية مفيدة ومواصلة التعلم والتطور.",
  "HAVE AN IDEA?":"هل لديك فكرة؟","Let's create":"لنصنع","something meaningful.":"شيئاً له معنى.","Questions, collaborations or just a good conversation — the orbit is open.":"للاستفسارات أو التعاون أو حتى محادثة لطيفة — الباب مفتوح.","Connect on Telegram ↗":"تواصل عبر تيليجرام ↗",
  "THE PERSON BEHIND THE UNIVERSE":"الشخص خلف هذا العالم","Full-Stack Developer · Creator of SpaceOva":"مطور Full-Stack · مؤسس SpaceOva",
  "I'm a university student and developer who started exploring programming at the age of 10. I enjoy turning ideas into useful digital experiences and discovering what technology can make possible.":"أنا طالب ومطور بدأت استكشاف البرمجة في سن العاشرة. أستمتع بتحويل الأفكار إلى تجارب رقمية مفيدة واكتشاف إمكانيات التقنية.",
  "Get in touch":"تواصل معي","MEET THE":"تعرّف على","CREATOR.":"المبدع.","View Profile":"عرض الملف الشخصي",
  "Started at 10":"بدأت في سن العاشرة","My programming journey began with curiosity and a desire to understand how digital things work.":"بدأت رحلتي مع البرمجة بدافع الفضول والرغبة في فهم كيفية عمل العالم الرقمي.",
  "WHAT I DO":"ماذا أفعل","Full-Stack Development":"تطوير Full-Stack","Building thoughtful web experiences and learning across frontend and backend technologies.":"أبني تجارب ويب مدروسة وأتعلم تقنيات الواجهة الأمامية والخلفية.",
  "WHAT DRIVES ME":"ما الذي يحفزني","Curiosity without limits":"فضول بلا حدود","Experimenting, improving, and turning ideas into useful projects one step at a time.":"أجرب وأتطور وأحوّل الأفكار إلى مشاريع مفيدة خطوة بخطوة.",
  "YOUR SPACEOVA ACCOUNT":"حسابك في SpaceOva","My Profile":"ملفي الشخصي","Your identity, your links, your corner of the universe.":"هويتك وروابطك ومساحتك الخاصة في هذا العالم.",
  "Loading account…":"جارٍ تحميل الحساب…","Signed in":"تم تسجيل الدخول","Edit profile":"تعديل الملف الشخصي","CONNECTED WORLDS":"روابطك الاجتماعية","No social links added yet.":"لم تضف روابط اجتماعية بعد.",
  "PROFILE EDITOR":"محرر الملف الشخصي","Make it yours.":"اجعله يعبر عنك.","Profile photo":"الصورة الشخصية","Cover image":"صورة الغلاف",
  "Choose photo":"اختيار صورة","Choose cover":"اختيار غلاف","Display name":"الاسم الظاهر","Email address":"البريد الإلكتروني",
  "About you":"نبذة عنك","Short and simple is perfect.":"نبذة قصيرة وبسيطة تكفي.","Social links":"روابط التواصل","All optional":"كلها اختيارية",
  "Website":"الموقع الإلكتروني","Save profile":"حفظ الملف الشخصي","Cancel":"إلغاء","← Back to SpaceOva":"← العودة إلى SpaceOva","Sign out":"تسجيل الخروج",
  "SPACEOVA COMMUNITY":"مجتمع SpaceOva","Welcome to SpaceOva.":"أهلاً بك في SpaceOva.","Sign in to continue your journey.":"سجّل الدخول لمتابعة رحلتك.",
  "Join the community and build your profile.":"انضم للمجتمع وأنشئ ملفك الشخصي.","Continue with Google":"المتابعة باستخدام Google",
  "or continue with email":"أو المتابعة بالبريد الإلكتروني","Display name":"الاسم الظاهر","Email address":"البريد الإلكتروني","Password":"كلمة المرور",
  "Forgot password?":"هل نسيت كلمة المرور؟","By continuing, you agree to use SpaceOva respectfully and responsibly.":"بالمتابعة، توافق على استخدام SpaceOva باحترام ومسؤولية.",
  "YOUR PERSONAL UNIVERSE":"عالمك الشخصي","Welcome back,":"مرحباً بعودتك،","Your space to plan, focus, and keep moving forward.":"مساحتك للتخطيط والتركيز والاستمرار في التقدم.",
  "View profile ↗":"عرض الملف الشخصي ↗","FOCUS SESSIONS":"جلسات التركيز","Completed on this device":"مكتملة على هذا الجهاز",
  "TASKS COMPLETED":"المهام المكتملة","Small steps add up":"الخطوات الصغيرة تصنع فرقاً","QUICK NOTES":"ملاحظات سريعة","Saved in this browser":"محفوظة في هذا المتصفح",
  "MAKE IT HAPPEN":"ابدأ التنفيذ","Today's focus":"تركيز اليوم","Add a task for today…":"أضف مهمة لليوم…","Add task +":"إضافة مهمة +",
  "Tasks are saved privately in this browser.":"تُحفظ مهامك بشكل خاص في هذا المتصفح.","DEEP WORK":"العمل العميق","Focus timer":"مؤقت التركيز",
  "Start focus":"ابدأ التركيز","Pause":"إيقاف مؤقت","Resume focus":"استئناف التركيز","Reset":"إعادة ضبط",
  "One thing at a time. You've got this.":"شيء واحد في كل مرة. أنت قادر!","QUICK ACCESS":"وصول سريع","Your workspace":"مساحة عملك",
  "Smart Tools":"أدوات ذكية","Useful browser utilities":"أدوات مفيدة للمتصفح","Personalization":"التخصيص","Photo, bio and social links":"الصورة والنبذة وروابط التواصل",
  "Meet the creator":"تعرّف على المبدع","The story behind SpaceOva":"قصة SpaceOva","Switch theme":"تغيير المظهر",
  "YOUR RECENT MOVES":"أحدث نشاطك","Activity center":"مركز النشاط","Clear":"مسح","SPACEOVA AI":"ذكاء SpaceOva",
  "Your ideas deserve a bigger universe.":"أفكارك تستحق عالماً أوسع.","Open AI preview ↗":"فتح معاينة المساعد ↗",
  "The AI assistant preview is available from the floating help button. A live generative AI connection is not configured yet.":"تتوفر نسخة تجريبية من المساعد عبر الزر العائم. لم يتم ربط نموذج ذكاء اصطناعي فعلي بعد.",
  "THE TOOLKIT BEHIND THE IDEAS":"الأدوات خلف الأفكار","Skills &":"المهارات و","Technologies.":"التقنيات.","THE SPACEOVA COLLECTION":"مجموعة SpaceOva","DEVELOPMENT":"التطوير","Development.":"التطوير.","Creative practice.":"الممارسة الإبداعية.","Languages.":"اللغات.","Useful Tools.":"أدوات مفيدة.","Text analyzer":"محلل النصوص","Your personal universe":"عالمك الشخصي",
  "Projects":"المشاريع","The Journal":"المجلة","Journal":"المجلة","Loading the collection…":"جارٍ تحميل المجموعة…","Loading the journal…":"جارٍ تحميل المجلة…",
  "Built with curiosity.":"صُنع بدافع الفضول.","Made with curiosity.":"صُنع بدافع الفضول.","Explore Beyond Limits":"استكشف بلا حدود",

  "A growing toolkit shaped by curiosity, practice and the things I love to build. Always learning, always improving.":"مجموعة مهارات تتطور بالفضول والتدريب وما أحب بناءه. أتعلم وأتحسن باستمرار.",
  "01 / DEVELOPMENT":"01 / التطوير","02 / DESIGN":"02 / التصميم","03 / LANGUAGES":"03 / اللغات","BUILDING FOR THE WEB":"بناء الويب",
  "My current technical focus is creating responsive, useful web experiences from interface to functionality.":"تركيزي التقني الحالي هو إنشاء تجارب ويب متجاوبة ومفيدة من الواجهة حتى الوظائف.",
  "Semantic structure and accessible foundations for the web.":"بنية دلالية وأساس متاح للجميع للويب.","Responsive layouts, visual systems, motion and polished interfaces.":"تصميمات متجاوبة وأنظمة بصرية وحركة وواجهات متقنة.",
  "Interactive experiences and the logic that brings web interfaces to life.":"تجارب تفاعلية ومنطق يمنح واجهات الويب الحياة.","Frontend foundation":"أساسيات الواجهة الأمامية",
  "Styling & responsive design":"التنسيق والتصميم المتجاوب","Web interactivity":"التفاعل على الويب","BEYOND THE CODE":"ما وراء البرمجة",
  "Design and visual creativity help turn technical ideas into experiences people enjoy using.":"يساعد التصميم والإبداع البصري في تحويل الأفكار التقنية إلى تجارب ممتعة.",
  "CREATIVE PRACTICE":"ممارسة إبداعية","Exploring user-friendly flows, clear layouts and thoughtful digital experiences.":"استكشاف تدفقات سهلة الاستخدام وتخطيطات واضحة وتجارب رقمية مدروسة.",
  "Interface design":"تصميم الواجهات","User experience":"تجربة المستخدم","CREATIVE TOOL":"أداة إبداعية",
  "Visual editing, composition and illustration as part of the creative process.":"تحرير الصور والتكوين والرسم كجزء من العملية الإبداعية.",
  "Visual editing":"تحرير بصري","Digital creativity":"إبداع رقمي","COMMUNICATION":"التواصل","Languages.":"اللغات.",
  "Languages open doors to knowledge, people and opportunities around the world.":"اللغات تفتح أبواب المعرفة والتواصل والفرص حول العالم.",
  "Native":"اللغة الأم","Intermediate":"متوسط","THE JOURNEY CONTINUES":"الرحلة مستمرة",
  "Skills grow.":"المهارات تنمو.","Possibilities expand.":"والإمكانيات تتسع.",
  "This page will evolve as I learn, build projects and gain real-world experience.":"ستتطور هذه الصفحة مع التعلم وبناء المشاريع واكتساب الخبرة العملية.",
  "Let's connect ↗":"لنتواصل ↗","Growing beyond limits.":"نمو بلا حدود.",
  "A SMALL CREATOR TOOLKIT":"مجموعة أدوات صغيرة للمبدعين","Useful Tools.":"أدوات مفيدة.","Simple tools that run locally in your browser. Your text stays on your device.":"أدوات بسيطة تعمل محلياً في متصفحك. يظل النص على جهازك.",
  "01 / TEXT UTILITY":"01 / أداة النصوص","Text analyzer.":"محلل النصوص.","Paste or type your text":"الصق النص أو اكتبه","Start writing here…":"ابدأ الكتابة هنا…",
  "Words":"كلمات","Characters":"أحرف","Lines":"أسطر","Reading time":"وقت القراءة","Copy text ↗":"نسخ النص ↗",
  "OPEN CHANNEL / SPACEOVA":"قناة التواصل / SpaceOva","Let's Connect.":"لنتواصل.","Have a question, a project idea or an opportunity? Send a message and let's start a conversation.":"هل لديك سؤال أو فكرة مشروع أو فرصة؟ أرسل رسالة ولنبدأ الحديث.",
  "Your name":"اسمك","Subject":"الموضوع","Message":"الرسالة","Send message ↗":"إرسال الرسالة ↗",
  "DIRECT CONNECTION":"تواصل مباشر","Find me around the orbit.":"اعثر عليّ عبر قنوات التواصل.",
  "Messages submitted here are sent to the SpaceOva database. Please don't include passwords or sensitive personal information.":"تُرسل الرسائل من هنا إلى قاعدة بيانات SpaceOva. يُرجى عدم تضمين كلمات مرور أو معلومات شخصية حساسة.",
  "A collection of things I've built, explored and imagined. Every project is another orbit around a new idea.":"مجموعة من الأشياء التي بنيتها واستكشفتها وتخيلتها. كل مشروع مدار جديد حول فكرة.",
  "The project collection is being prepared. Check back soon.":"نعمل على تجهيز مجموعة المشاريع. عُد قريباً.",
  "The project collection is being prepared.":"نعمل على تجهيز مجموعة المشاريع.",
  "Projects are temporarily unavailable. Please try again later.":"المشاريع غير متاحة مؤقتاً. حاول مرة أخرى لاحقاً.",
  "Contact":"تواصل","Email":"البريد الإلكتروني","Telegram":"تيليجرام","German":"الألمانية","Japanese":"اليابانية","Arabic":"العربية","English":"الإنجليزية","ADVANCED":"متقدم","CREATIVE PRACTICE":"ممارسة إبداعية","CREATIVE TOOL":"أداة إبداعية",
  "Profile photo updated.":"تم تحديث الصورة الشخصية.","Cover image updated.":"تم تحديث صورة الغلاف.",
  "Your profile has been updated.":"تم تحديث ملفك الشخصي.","Saving your profile…":"جارٍ حفظ ملفك الشخصي…",
  "Please enter a name with at least 2 characters.":"يرجى إدخال اسم لا يقل عن حرفين.",
  "Please choose a JPG, PNG or WEBP image.":"يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP.",
  "Image must be 5 MB or smaller.":"يجب ألا يتجاوز حجم الصورة 5 ميجابايت.",
  "Image upload failed. Please try again.":"تعذر رفع الصورة. حاول مرة أخرى.",
  "Please enter a valid website link for website.":"يرجى إدخال رابط صحيح للموقع.",
  "Account created. Check your email to confirm your address.":"تم إنشاء الحساب. تحقق من بريدك لتأكيد العنوان.",
  "Password reset email sent. Check your inbox.":"تم إرسال رسالة إعادة تعيين كلمة المرور. تحقق من بريدك.",
  "Connecting to Google…":"جارٍ الاتصال بـ Google…","Signing you in…":"جارٍ تسجيل الدخول…","Creating your account…":"جارٍ إنشاء حسابك…",
  "Finishing secure sign-in…":"جارٍ إكمال تسجيل الدخول الآمن…","Signed in successfully. Opening SpaceOva…":"تم تسجيل الدخول بنجاح. جارٍ فتح SpaceOva…",
  "One thing at a time. You've got this.":"شيء واحد في كل مرة. أنت قادر!","Focus session complete. Nice work!":"اكتملت جلسة التركيز. أحسنت!",
  "Paused. Take a breath.":"تم الإيقاف المؤقت. خذ نفساً.","Timer reset. Ready when you are.":"تمت إعادة ضبط المؤقت. أنت جاهز متى شئت."
};

const titleTranslations = {
  "Home — SpaceOva":"الرئيسية — SpaceOva","My Profile — SpaceOva":"ملفي الشخصي — SpaceOva",
  "Dashboard — SpaceOva":"لوحة التحكم — SpaceOva","About — SpaceOva":"من نحن — SpaceOva",
  "Skills & Technologies — SpaceOva":"المهارات والتقنيات — SpaceOva","Tools — SpaceOva":"الأدوات — SpaceOva",
  "Contact — SpaceOva":"تواصل — SpaceOva","Projects — SpaceOva":"المشاريع — SpaceOva",
  "Journal — SpaceOva":"المجلة — SpaceOva","Join SpaceOva":"انضم إلى SpaceOva","Tools — SpaceOva":"الأدوات — SpaceOva","Contact — SpaceOva":"تواصل — SpaceOva","Skills & Technologies — SpaceOva":"المهارات والتقنيات — SpaceOva","Projects — SpaceOva":"المشاريع — SpaceOva","Journal Entry — SpaceOva":"مقالة — SpaceOva"
};

let currentLanguage = "en";
const originalText = new WeakMap();
const normalize = value => value.replace(/\s+/g, " ").trim();

function translateNode(node) {
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  const original = originalText.get(node) ?? node.nodeValue;
  if (!originalText.has(node)) originalText.set(node, original);
  const key = normalize(original);
  const translated = currentLanguage === "ar" ? translations[key] : null;
  if (currentLanguage === "ar" && translated) {
    const leading = original.match(/^\s*/)?.[0] || "";
    const trailing = original.match(/\s*$/)?.[0] || "";
    node.nodeValue = leading + translated + trailing;
  } else if (currentLanguage === "en") {
    node.nodeValue = original;
  }
}

function translateElement(root = document.body) {
  if (currentLanguage === "en") {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node; while ((node = walker.nextNode())) translateNode(node);
  } else {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node; while ((node = walker.nextNode())) translateNode(node);
  }
  const attributes = ["placeholder", "aria-label", "title"];
  root.querySelectorAll?.("*").forEach(el => attributes.forEach(attr => {
    if (!el.hasAttribute(attr)) return;
    const original = el.dataset["soOriginal" + attr.replace(/[^a-z]/gi,"").replace(/^./,s=>s.toUpperCase())] ?? el.getAttribute(attr);
    const key = normalize(original);
    if (!el.dataset["soOriginal" + attr.replace(/[^a-z]/gi,"").replace(/^./,s=>s.toUpperCase())]) el.dataset["soOriginal" + attr.replace(/[^a-z]/gi,"").replace(/^./,s=>s.toUpperCase())] = original;
    el.setAttribute(attr, currentLanguage === "ar" ? (translations[key] || original) : original);
  }));
  if (document.title) {
    const originalTitle = document.documentElement.dataset.soOriginalTitle || document.title;
    document.documentElement.dataset.soOriginalTitle = originalTitle;
    document.title = currentLanguage === "ar" ? (titleTranslations[originalTitle] || originalTitle) : originalTitle;
  }
}

function applyLanguage(language) {
  currentLanguage = language === "ar" ? "ar" : "en";
  document.documentElement.lang = currentLanguage;
  document.documentElement.dir = currentLanguage === "ar" ? "rtl" : "ltr";
  document.body.dir = document.documentElement.dir;
  document.body.classList.toggle("so-rtl", currentLanguage === "ar");
  translateElement();
  const select = document.getElementById("spaceovaLanguage");
  if (select) select.value = currentLanguage;
  try { localStorage.setItem(STORAGE.language, currentLanguage); } catch {}
}

function applyTheme(theme) {
  const selected = theme === "dark" ? "dark" : "light";
  document.body.classList.toggle("light", selected === "light");
  document.documentElement.dataset.theme = selected;
  document.body.dataset.theme = selected;
  document.querySelectorAll("[data-theme-toggle]").forEach(button => {
    button.setAttribute("aria-pressed", String(selected === "light"));
    const label = selected === "light" ? "Switch to dark mode" : "Switch to light mode";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  });
  const toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.checked = selected === "light";
    toggle.setAttribute("aria-label", selected === "light" ? "Light mode enabled" : "Dark mode enabled");
  }
  try { localStorage.setItem(STORAGE.theme, selected); } catch {}
}

export function initPreferences({ supabase, themeToggle, languageSelect }) {
  let syncing = false;
  let saveTimer;
  // Track explicit choices separately from defaults written during initialization.
  let hasLocalTheme = false;
  let hasLocalLanguage = false;
  try {
    const savedTheme = localStorage.getItem(STORAGE.theme);
    const savedLanguage = localStorage.getItem(STORAGE.language);
    hasLocalTheme = savedTheme === "dark" || savedTheme === "light";
    hasLocalLanguage = savedLanguage === "en" || savedLanguage === "ar";
  } catch {}
  let preferences = {
    theme: (() => { try { return localStorage.getItem(STORAGE.theme) || "light"; } catch { return "light"; } })(),
    language: (() => { try { return localStorage.getItem(STORAGE.language) || "en"; } catch { return "en"; } })()
  };

  const saveToAccount = async () => {
    if (syncing) return;
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      await supabase.auth.updateUser({ data: { spaceova_preferences: preferences } });
    } catch (error) {
      console.warn("SpaceOva preferences sync:", error?.message || error);
    }
  };
  const scheduleSave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveToAccount, 350);
  };

  applyTheme(preferences.theme);
  applyLanguage(preferences.language);

  document.addEventListener("spaceova:preferences-change", event => {
    const nextTheme = event.detail?.theme;
    if (nextTheme === "light" || nextTheme === "dark") { hasLocalTheme = true; preferences.theme = nextTheme; applyTheme(nextTheme); scheduleSave(); }
  });

  themeToggle?.addEventListener("change", () => {
    hasLocalTheme = true;
    preferences.theme = themeToggle.checked ? "light" : "dark";
    applyTheme(preferences.theme);
    scheduleSave();
  });
  languageSelect?.addEventListener("change", () => {
    hasLocalLanguage = true;
    preferences.language = languageSelect.value === "ar" ? "ar" : "en";
    applyLanguage(preferences.language);
    scheduleSave();
  });

  const loadAccountPreferences = async (user) => {
    if (!user) return;
    const stored = user.user_metadata?.spaceova_preferences || {};
    // The choice already active on this device must survive sign-in.
    // Account settings are used only on a device with no local choice yet.
    syncing = true;
    preferences = {
      theme: hasLocalTheme ? preferences.theme :
        (stored.theme === "dark" || stored.theme === "light" ? stored.theme : preferences.theme),
      language: hasLocalLanguage ? preferences.language :
        (stored.language === "en" || stored.language === "ar" ? stored.language : preferences.language)
    };
    applyTheme(preferences.theme);
    applyLanguage(preferences.language);
    hasLocalTheme = true;
    hasLocalLanguage = true;
    syncing = false;

    // Keep the account in sync with the preference the user is actually using.
    if (stored.theme !== preferences.theme || stored.language !== preferences.language) {
      await saveToAccount();
    }
  };

  supabase.auth.getUser().then(({ data, error }) => {
    if (!error) loadAccountPreferences(data.user);
  }).catch(error => console.warn("SpaceOva account preferences:", error?.message || error));
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" || event === "INITIAL_SESSION" || event === "USER_UPDATED") {
      setTimeout(() => loadAccountPreferences(session?.user), 0);
    }
  });

  const observer = new MutationObserver(records => {
    if (currentLanguage !== "ar") return;
    for (const record of records) {
      record.addedNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) translateNode(node);
        else if (node.nodeType === Node.ELEMENT_NODE) translateElement(node);
      });
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
