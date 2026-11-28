/* ============================================================
   بيانات جريدة ديوان تاريخ — نسخة تجريبية (Mock)
   كل البيانات هنا محلية للعرض فقط.
   للنسخة الحقيقية: استبدل دوال DiwanStore بطلبات Supabase.
   الجداول والصلاحيات جاهزة في supabase-newspaper-migration.sql
   ============================================================ */

const DIWAN_SECTIONS = ["الكل", "شخصيات", "حضارة", "معارك", "أسرار"];

const DIWAN_SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
const DIWAN_SUPABASE_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

const DIWAN_ARTICLES = [
  {
    id: "ahramat-secret",
    hook: "أهرامات الجيزة: السر اللي خلّاها واقفة 4500 سنة",
    section: "أسرار",
    publisher: "د. أحمد الشاذلي",
    icon: "fa-solid fa-landmark",
    cover: ["#C8A24A", "#8C6D24"],
    date: "٢١ نوفمبر ٢٠٢٦",
    hero: true,
    image: "", // في النسخة الحقيقية: رابط الصورة من Supabase Storage
    paragraphs: [
      "لما تقف قدام الهرم الأكبر، أول حاجة تيجي في بالك: إزاي ناس من 4500 سنة بنت حاجة لسه واقفة لحد دلوقتي؟ الإجابة مش سحر ولا كائنات فضائية، الإجابة هندسة عبقرية من المصريين القدماء.",
      "الهرم اتبنى بحوالي 2.3 مليون كتلة حجرية، وزن الواحدة منها بيوصل من 2.5 لـ 15 طن. الكتل دي متقصوصة بدقة تخليك تدخل شفرة بينها بصعوبة، والقاعدة متضبطة على الاتجاهات الأصلية الأربعة بانحراف أقل من جزء من الدرجة.",
      "السر الأكبر في توزيع الوزن: شكل الهرم نفسه بيوزع ضغط ملايين الأطنان على القاعدة بالتساوي، والحجر الجيري المحلي اتعالج بطريقة تخلي الفواصل تمتص حركة الأرض مع الزلازل على مدار آلاف السنين.",
      "ومش بس البناء، التنظيم نفسه كان معجزة: عشرات الآلاف من العمال المهرة، مش عبيد زي ما الأساطير بتقول، كانوا بيتقسموا فرق ليها أسماء وفخر بشغلها، وبياكلوا ويتعالجوا على حساب الدولة.",
      "الهرم مش مجرد مقبرة، الهرم رسالة من حضارة قالت للعالم: إحنا هنا، وإحنا فاضلين."
    ],
    source: "موسوعة مصر القديمة — سليم حسن"
  },
  {
    id: "hatshepsut",
    hook: "حتشبسوت: الملكة اللي لبست لحية مستعارة وحكمت مصر",
    section: "شخصيات",
    publisher: "نورهان عادل",
    icon: "fa-solid fa-crown",
    cover: ["#B33A2B", "#7A241B"],
    date: "٢٠ نوفمبر ٢٠٢٦",
    hero: true,
    image: "",
    paragraphs: [
      "في زمن كان الحكم فيه للرجالة بس، طلعت ست واحدة وقالت: لأ، أنا اللي هحكم. حتشبسوت مش بس حكمت، حكمت مصر في واحدة من أقوى فتراتها على الإطلاق.",
      "بعد وفاة جوزها تحتمس التاني، المفروض إن ابنه الصغير تحتمس التالت ياخد العرش، وحتشبسوت تبقى وصية عليه. بس سنة ورا سنة، حتشبسوت قررت تاخد الخطوة اللي محدش متوقعها: اتوجت فرعون رسمي.",
      "عشان الناس والكهنة يتقبلوا فرعون ست، استخدمت كل أدوات الشرعية: ظهرت في التماثيل باللحية المستعارة والزي الملكي، وقالت إن الإله آمون نفسه اختارها. كانت فاهمة إن السياسة صورة ورسالة قبل ما تكون أوامر.",
      "حكمها كان عصر ذهبي: بعثة بونت الشهيرة اللي جابت البخور والذهب والأشجار، ومشاريع بناء ضخمة أشهرها معبدها في الدير البحري اللي لسه مبهورين بيه لحد النهاردة.",
      "بعد وفاتها حاول تحتمس التالت يمسح اسمها من المعابد، بس التاريخ عمره ما بيمسح العظمة. حتشبسوت فضلت واحدة من أعظم حكام مصر، ست كانت أو راجل."
    ],
    source: "تاريخ مصر القديمة — نيكولاس غريمال"
  },
  {
    id: "kadesh",
    hook: "معركة قادش: يوم كتب رمسيس التاني أول معاهدة سلام في التاريخ",
    section: "معارك",
    publisher: "كريم مصطفى",
    icon: "fa-solid fa-shield-halved",
    cover: ["#1F4E8C", "#14315A"],
    date: "١٩ نوفمبر ٢٠٢٦",
    hero: true,
    image: "",
    paragraphs: [
      "سنة 1274 قبل الميلاد، واقف قدام بعض أعظم إمبراطوريتين في العالم القديم: مصر بقيادة رمسيس التاني، والحيثيين بقيادة مواتالي التاني. المكان: مدينة قادش على نهر العاصي.",
      "رمسيس وقع في فخ: جواسيس حثيين أوهموه إن جيشهم بعيد، وفجأة لقى العربيات الحربية الحثية بتضرب معسكره وهو في وضع صعب جداً. المعركة كانت على وشك تبقى كارثة.",
      "بس رمسيس قاد بنفسه هجوم مضاد وقدر يصمد لحد ما التعزيزات توصل. النتيجة النهائية؟ تعادل مكلف للطرفين، وكل واحد رجع بلده يعلن إنه هو المنتصر.",
      "الأهم من المعركة اللي جت بعدها بحوالي 15 سنة: أول معاهدة سلام مكتوبة معروفة في التاريخ بين مصر والحيثيين، نصها محفوظ على جدران الكرنك، ونسخة منها معلقة النهاردة في مقر الأمم المتحدة.",
      "قادش علمتنا إن أعظم انتصار ممكن يطلع من معركة، هو إن الطرفين يكتشفوا إن السلام أرخص من الحرب."
    ],
    source: "رمسيس الكبير — كينيث كيتشن"
  },
  {
    id: "imhotep",
    hook: "إيمحوتب: أول مهندس ودكتور يعرفه التاريخ البشري",
    section: "شخصيات",
    publisher: "مريم حسن",
    icon: "fa-solid fa-compass-drafting",
    cover: ["#6B6253", "#3E392F"],
    date: "١٨ نوفمبر ٢٠٢٦",
    image: "",
    paragraphs: [
      "قبل نيوتن وأينشتاين وابن سينا بآلاف السنين، كان فيه راجل مصري اسمه إيمحوتب، فتح للبشرية بابين في نفس العمر: الهندسة والطب.",
      "إيمحوتب كان وزير الملك زوسر في الأسرة التالتة، وهو العقل اللي صمم أول بناء حجري ضخم في التاريخ: هرم سقارة المدرج. من مقابر الطين البسيطة، لهرم من 6 درجات شايل السما. القفزة دي غيرت العمارة للأبد.",
      "وفي الطب، بيُنسب لإيمحوتب بردية إدوين سميث، واحدة من أقدم الوثائق الطبية في العالم، وفيها وصف علمي منظم لحالات جراحية وتشخيصها وعلاجها، من غير سحر ولا طلاسم.",
      "عظمة إيمحوتب وصلت إن المصريين بعده بألفين سنة عبدوه إله للطب والحكمة، واليونانيين شبهوه بأسكلبيوس إله الطب عندهم. قليل جداً من البشر يتحولوا من شخص حقيقي لأسطورة عاشت 3000 سنة.",
      "إيمحوتب مش بس أول مهندس ولا أول دكتور، إيمحوتب أول واحد يثبت إن العقل البشري قادر يبني ويعالج ويتجاوز زمنه."
    ],
    source: "الحضارة المصرية القديمة — جارست ماسبيرو"
  },
  {
    id: "alexandria-library",
    hook: "مكتبة الإسكندرية: حلم جمّع علم الدنيا في مكان واحد",
    section: "حضارة",
    publisher: "عمر سامي",
    icon: "fa-solid fa-book-open",
    cover: ["#1C1A17", "#C8A24A"],
    date: "١٧ نوفمبر ٢٠٢٦",
    image: "",
    paragraphs: [
      "تخيل مكان واحد فيه كل اللي البشرية كتبته: مئات الآلاف من اللفائف في الفلسفة والطب والفلك والشعر. ده مش خيال علمي، دي كانت مكتبة الإسكندرية القديمة.",
      "البطالمة أسسوها في القرن التالت قبل الميلاد، وكان عندهم هوس حقيقي بالكتب: أي سفينة ترسي في ميناء الإسكندرية كان بيتم فحصها، وأي كتاب يلاقوه كان بيتاخد ويتنسخ، والنسخة ترجع للصاحب والأصل يفضل في المكتبة.",
      "المكتبة مش كانت رفوف وبس، كانت جامعة بمعنى الكلمة: علماء زي إقليدس اللي كتب أساسيات الهندسة، وإراتوستينس اللي قاس محيط الأرض بدقة مذهلة بعصاية وظل، وHypatia اللي دفعت حياتها ثمن العلم.",
      "اختفاء المكتبة على مراحل مأساوية خسرت البشرية بسببه نصوص مكناش هنعرفها تاني. بس فكرتها ممتتش: إن المعرفة حق للجميع وإن جمعها وحمايتها شرف.",
      "والنهاردة مكتبة الإسكندرية الجديدة واقفة على نفس الشط، بتكمل نفس الحلم القديم."
    ],
    source: "مكتبة الإسكندرية: التاريخ والأسطورة — مصطفى العبادي"
  },
  {
    id: "senusret",
    hook: "سنوسرت التالت: الفرعون اللي أمّن حدود مصر الجنوبية",
    section: "شخصيات",
    publisher: "سلمى فؤاد",
    icon: "fa-solid fa-monument",
    cover: ["#2E5E4E", "#173A2F"],
    date: "١٦ نوفمبر ٢٠٢٦",
    image: "",
    paragraphs: [
      "في عهد الدولة الوسطى، طلع فرعون وشه في التماثيل تعبان وعينيه غرقانة، مش فرعون متكبر زي المعتاد. ده سنوسرت التالت، واحد من أقوى ملوك مصر عسكرياً.",
      "سنوسرت كان فاهم إن أمن مصر بيبدأ من حدودها. قاد حملات متتالية في النوبة، ووصل بحدود مصر الجنوبية لعند الشلال التاني، وبنى سلسلة قلاع ضخمة على النيل زي حصن بوهن عشان تحمي الحدود والتجارة.",
      "وعمل حاجة تاريخية: نصب لوحات حدودية مكتوب فيها تحذير واضح إن مفيش نوبي يعدي الحدود دي غير بإذن رسمي للتجارة. يعني بمعنى الكلمة، أول منظومة حدود منظمة في التاريخ.",
      "مش بس عسكري، سنوسرت أعاد تنظيم الدولة داخلياً وقلص سلطة الحكام المحليين وقوّى الإدارة المركزية، وخلّى مصر دولة محكمة من فين للأسفل.",
      "عشان كده المصريين القدماء نفسهم اعتبروه بطل قومي وعبدوه إله في النوبة بعد وفاته. الفرعون اللي وشه كان تعبان، كان تعبان من كتر ما كان بيحمي بلده."
    ],
    source: "الدولة الوسطى المصرية — وولفرام غرايتسكي"
  },
  {
    id: "hieroglyphs",
    hook: "الهيروغليفية: لما الكلام كان صور",
    section: "حضارة",
    publisher: "يوسف نبيل",
    icon: "fa-solid fa-feather-pointed",
    cover: ["#7A5C1E", "#C8A24A"],
    date: "١٥ نوفمبر ٢٠٢٦",
    image: "",
    paragraphs: [
      "تخيل تكتب رسالة لصاحبك بصور: عصفورة، عين، موجة مية، ورجل قاعد. دي مش إيموجيز، دي الهيروغليفية، نظام الكتابة اللي المصريين استخدموه أكتر من 3000 سنة.",
      "كلمة هيروغليف معناها الكتابة المقدسة، لأن المصريين كانوا شايفين إن الكتابة هدية من الإله تحوت. وكانت بتتكتب في كل الاتجاهات: من اليمين للشمال، من الشمال لليمين، وحتى من فوق لتحت.",
      "النظام عبقري في بساطته: بعض الرموز بتمثل صوت واحد زي الحروف، وبعضها بتمثل مقطع كامل، وبعضها بتمثل الفكرة نفسها. يعني نظام كامل يقدر يعبر عن أي كلام.",
      "الهيروغليفية اتنسيت قرون طويلة لحد ما حجر رشيد اتكتشف سنة 1799، والعبقري شامبليون قدر يفك الشفرة سنة 1822، وبكده رجع صوت الحضارة المصرية يتسمع من تاني بعد صمت 1400 سنة.",
      "كل نقش على معبد وكل ورقة بردي، بقت دلوقتي بتتكلم. والفضل لشعب قرر من 5000 سنة إن كلامه يستاهل يتسجل."
    ],
    source: "فك رموز الكتابة المصرية — جان فرانسوا شامبليون"
  },
  {
    id: "mummification",
    hook: "التحنيط: العلم اللي حيّر العلماء لحد النهاردة",
    section: "أسرار",
    publisher: "منة خالد",
    icon: "fa-solid fa-flask",
    cover: ["#4A3B5C", "#241C30"],
    date: "١٤ نوفمبر ٢٠٢٦",
    image: "",
    paragraphs: [
      "مومياء عمرها 3000 سنة، شعرها موجود، ملامح وشها واضحة، وحتى بصماتها متسجلة. إزاي المصريين القدماء عملوا حاجة العلم الحديث لسه بيدرسها لحد دلوقتي؟",
      "التحنيط كان عملية بتااخد حوالي 70 يوم كاملين، وبيبدأ باستخراج الأعضاء الداخلية وحفظها في أوعية خاصة اسمها الأواني الكانوبية، ما عدا القلب اللي كان بيفضل مكانه لأنه مركز الروح عندهم.",
      "الخطوة السحرية اسمها ملح النطرون: مادة طبيعية من وادي النطرون كانت بتغطي الجسم 40 يوم وتسحب منه كل الرطوبة، والرطوبة هي أساس التعفن. من غير كيمياء حديثة، المصريين اكتشفوا علم الحفظ بالتجربة والتراكم.",
      "بعدها الزيوت والراتنجات واللفائف الكتانية، بطقوس دينية في كل طبقة، لحد ما الجسد يتحول لحاجة تقدر تعيش آلاف السنين. مش عشوائية، دي صناعة كاملة ليها مدارس وأجيال من المتخصصين.",
      "الهدف مش كان علمي بس، كان إيمان: إن الجسد لازم يفضل سليم عشان الروح ترجعله في العالم التاني. التحنيط في الآخر هو أطول رسالة حب كتبها شعب للحياة بعد الموت."
    ],
    source: "أسرار المومياوات المصرية — زاهي حواس"
  }
];

/* ------------------------------------------------------------
   DiwanStore: طبقة البيانات المحلية (تفاعلات + تعليقات)
   حالياً: localStorage على جهاز الزائر.
   للنسخة الحقيقية: نفس الدوال دي هتنادي Supabase
   (جداول article_reactions و comments في ملف المايجريشن)
   ------------------------------------------------------------ */
const DiwanStore = {
  reactionsKey: "diwan:reactions",
  myReactionsKey: "diwan:my-reactions",
  commentsKey: "diwan:comments",

  remoteArticles: null,

  getArticles() { return (this.remoteArticles || DIWAN_ARTICLES).slice(); },
  getArticle(id) { return (this.remoteArticles || DIWAN_ARTICLES).find(a => String(a.id) === String(id)) || null; },

  // تحميل المقالات الحقيقية من Supabase لو جدول الجريدة اتعمل واتنشر.
  // لو الجدول مش موجود أو مفيش مقالات منشورة: بيفضل العرض التجريبي زي ما هو.
  async loadRemote() {
    try {
      const res = await fetch(
        DIWAN_SUPABASE_URL + "/rest/v1/articles?status=eq.published&select=id,hook,section,publisher_name,cover_image_url,body_paragraphs,published_at&order=published_at.desc",
        { headers: { apikey: DIWAN_SUPABASE_KEY } }
      );
      if (!res.ok) return false; // الجدول لسه ما اتعملش
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) return false;
      this.remoteArticles = rows.map(function (r, i) {
        return {
          id: String(r.id),
          hook: r.hook,
          section: r.section || "حكايات",
          publisher: r.publisher_name || "ديوان تاريخ",
          icon: "fa-solid fa-newspaper",
          cover: ["#C8A24A", "#8C6D24"],
          date: new Date(r.published_at).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }),
          hero: i < 3,
          image: r.cover_image_url || "",
          paragraphs: Array.isArray(r.body_paragraphs) ? r.body_paragraphs : [],
          source: ""
        };
      });
      await this.loadRemoteCounts();
      return true;
    } catch (e) {
      return false; // أي مشكلة شبكة: النسخة التجريبية شغالة
    }
  },

  _read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch (e) { return fallback; }
  },
  _write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} },

  remoteCounts: {},

  // مفتاح ثابت لكل زائر عشان يقدر يغير أو يشيل تفاعله
  visitorKey() {
    let k = null;
    try { k = localStorage.getItem("diwan:visitor-key"); } catch (e) {}
    if (!k) {
      k = (crypto.randomUUID ? crypto.randomUUID() : "v-" + Date.now() + "-" + Math.random().toString(36).slice(2));
      try { localStorage.setItem("diwan:visitor-key", k); } catch (e) {}
    }
    return k;
  },

  // تحميل عدادات التفاعلات الحقيقية من Supabase
  async loadRemoteCounts() {
    this.remoteCounts = {};
    try {
      const res = await fetch(
        DIWAN_SUPABASE_URL + "/rest/v1/article_reactions?select=article_id,kind",
        { headers: { apikey: DIWAN_SUPABASE_KEY } }
      );
      if (!res.ok) return;
      const rows = await res.json();
      for (const r of rows) {
        const id = String(r.article_id);
        this.remoteCounts[id] = this.remoteCounts[id] || { like: 0, love: 0, wow: 0, sad: 0, fire: 0 };
        if (this.remoteCounts[id][r.kind] != null) this.remoteCounts[id][r.kind]++;
      }
    } catch (e) {}
  },

  // أرقام بداية وهمية للعرض التجريبي بس — المقالات الحقيقية بتقرا عداداتها من Supabase
  baseCounts(id) {
    if (this.remoteArticles) {
      const rc = this.remoteCounts[String(id)];
      return rc ? { like: rc.like, love: rc.love, wow: rc.wow, sad: rc.sad, fire: rc.fire } : { like: 0, love: 0, wow: 0, sad: 0, fire: 0 };
    }
    let h = 0;
    for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997;
    return { like: 8 + (h % 40), love: 3 + (h % 25), wow: 1 + (h % 12), sad: h % 4, fire: 2 + (h % 15) };
  },

  getReactions(id) {
    // المقالات الحقيقية: العدادات من Supabase مباشرة (تفاعل الزائر نفسه محسوب فيها)
    if (this.remoteArticles) return this.baseCounts(id);
    const all = this._read(this.reactionsKey, {});
    const base = this.baseCounts(id);
    const saved = all[id] || {};
    const out = {};
    for (const k of Object.keys(base)) out[k] = base[k] + (saved[k] || 0);
    return out;
  },
  myReaction(id) { return this._read(this.myReactionsKey, {})[id] || null; },

  toggleReaction(id, kind) {
    const mine = this._read(this.myReactionsKey, {});
    const current = mine[id];
    const next = current === kind ? null : kind;
    // المقالات الحقيقية: نحدّث العدادات المحلية المتجابة من Supabase مباشرة
    if (this.remoteArticles) {
      const idStr = String(id);
      this.remoteCounts[idStr] = this.remoteCounts[idStr] || { like: 0, love: 0, wow: 0, sad: 0, fire: 0 };
      const rc = this.remoteCounts[idStr];
      if (current && rc[current] != null) rc[current] = Math.max(0, rc[current] - 1);
      if (next) rc[next] = (rc[next] || 0) + 1;
    } else {
      const all = this._read(this.reactionsKey, {});
      all[id] = all[id] || {};
      if (current === kind) {
        all[id][kind] = Math.max(0, (all[id][kind] || 0) - 1);
      } else {
        if (current) all[id][current] = Math.max(0, (all[id][current] || 0) - 1);
        all[id][kind] = (all[id][kind] || 0) + 1;
      }
      this._write(this.reactionsKey, all);
    }
    if (next) mine[id] = next; else delete mine[id];
    this._write(this.myReactionsKey, mine);
    this.syncReactionRemote(id, next);
    return { counts: this.getReactions(id), mine: next };
  },

  // مزامنة تفاعل الزائر مع Supabase (للمقالات الحقيقية بس): سطر واحد لكل زائر لكل مقال
  syncReactionRemote(id, kind) {
    if (!this.remoteArticles) return;
    const url = DIWAN_SUPABASE_URL + "/rest/v1/article_reactions";
    const headers = { apikey: DIWAN_SUPABASE_KEY, "Content-Type": "application/json" };
    const key = this.visitorKey();
    if (kind) {
      fetch(url, {
        method: "POST",
        headers: Object.assign({}, headers, { Prefer: "resolution=merge-duplicates" }),
        body: JSON.stringify({ article_id: Number(id), visitor_key: key, kind: kind })
      }).catch(function () {});
    } else {
      fetch(url + "?article_id=eq." + encodeURIComponent(id) + "&visitor_key=eq." + encodeURIComponent(key), {
        method: "DELETE",
        headers: headers
      }).catch(function () {});
    }
  },

  // تعليقات المقالات الحقيقية: القراءة من Supabase (المعتمد بس)، والإضافة بتستنى مراجعة الإدارة
  async fetchComments(id) {
    if (!this.remoteArticles) return this.getComments(id);
    try {
      const res = await fetch(
        DIWAN_SUPABASE_URL + "/rest/v1/comments?article_id=eq." + encodeURIComponent(id) + "&status=eq.approved&select=author_name,body,created_at&order=created_at.asc",
        { headers: { apikey: DIWAN_SUPABASE_KEY } }
      );
      if (!res.ok) return [];
      const rows = await res.json();
      return rows.map(function (r) {
        return {
          name: r.author_name,
          text: r.body,
          at: new Date(r.created_at).toLocaleDateString("ar-EG", { day: "numeric", month: "long" })
        };
      });
    } catch (e) { return []; }
  },

  async addCommentRemote(id, name, text) {
    try {
      const res = await fetch(DIWAN_SUPABASE_URL + "/rest/v1/comments", {
        method: "POST",
        headers: { apikey: DIWAN_SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ article_id: Number(id), author_name: name, body: text, status: "pending" })
      });
      return res.ok;
    } catch (e) { return false; }
  },

  getComments(id) {
    const seeds = {
      "ahramat-secret": [{ name: "حسام", text: "مقال جميل، معلومة العمال المهرة دي أول مرة أعرفها", at: "منذ يوم" }],
      "hatshepsut": [{ name: "ريم", text: "حتشبسوت أيقونة بجد", at: "منذ يومين" }]
    };
    const saved = this._read(this.commentsKey, {})[id] || [];
    return (seeds[id] || []).concat(saved);
  },
  addComment(id, name, text) {
    const all = this._read(this.commentsKey, {});
    all[id] = all[id] || [];
    const c = { name: name, text: text, at: "الآن" };
    all[id].push(c);
    this._write(this.commentsKey, all);
    return c;
  }
};

const REACTION_KINDS = [
  { key: "like", icon: "fa-solid fa-thumbs-up", label: "عجبني" },
  { key: "love", icon: "fa-solid fa-heart", label: "بحبها" },
  { key: "wow", icon: "fa-solid fa-face-surprise", label: "مذهل" },
  { key: "sad", icon: "fa-solid fa-face-sad-tear", label: "مؤثر" },
  { key: "fire", icon: "fa-solid fa-fire", label: "نار" }
];

function reactionBarHTML(articleId, extraClass) {
  const counts = DiwanStore.getReactions(articleId);
  const mine = DiwanStore.myReaction(articleId);
  return '<div class="reactions ' + (extraClass || '') + '" data-article="' + articleId + '">' +
    REACTION_KINDS.map(k =>
      '<button class="reaction' + (mine === k.key ? ' active' : '') + '" data-kind="' + k.key + '" title="' + k.label + '">' +
      '<i class="r-icon ' + k.icon + '"></i><span class="r-count">' + counts[k.key] + '</span></button>'
    ).join('') + '</div>';
}

function bindReactionBars(root) {
  (root || document).querySelectorAll('.reactions').forEach(bar => {
    const id = bar.getAttribute('data-article');
    bar.querySelectorAll('.reaction').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = DiwanStore.toggleReaction(id, btn.getAttribute('data-kind'));
        bar.querySelectorAll('.reaction').forEach(b => {
          const k = b.getAttribute('data-kind');
          b.querySelector('.r-count').textContent = res.counts[k];
          b.classList.toggle('active', res.mine === k);
        });
        btn.classList.add('pop');
        setTimeout(() => btn.classList.remove('pop'), 250);
      });
    });
  });
}

// تأمين: تنقية أي نص جاي من قاعدة البيانات أو من الزائر قبل ما يتحط في HTML
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function coverHTML(article, cls) {
  if (article.image) {
    return '<div class="cover ' + (cls || '') + '"><img src="' + esc(article.image) + '" alt="' + esc(article.hook) + '" loading="lazy"></div>';
  }
  return '<div class="cover cover-art ' + (cls || '') + '" style="background:linear-gradient(135deg,' + article.cover[0] + ',' + article.cover[1] + ')">' +
    '<span class="cover-icon"><i class="' + article.icon + '"></i></span>' +
    '<span class="cover-ring"></span>' +
    '</div>';
}
