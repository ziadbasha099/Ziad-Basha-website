/* ============ I18N ============ */
const translations = {
  ar: {
    nav_about:"نبذة", nav_skills:"المهارات", nav_process:"أسلوب العمل", nav_work:"الأعمال", nav_contact:"تواصل",
    hero_eyebrow:"متاح لمشاريع جديدة",
    hero_name1:"زياد", hero_name2:"باشا",
    hero_prefix:"// ",
    hero_cta1:"شاهد أعمالي", 
    hero_cta2:"ابنِ موقعك 🌱",
    cine_c1_t:"كل مشروع يبدأ بفكرة",
    cine_c1_s:"تسقط فجأة، ولا تترك لك خيارًا إلا أن تبنيها.",
    cine_c2_t:"نكسر المألوف",
    cine_c2_s:"نحفر في الفوضى حتى نصل إلى الجوهر.",
    cine_c3_t:"فتصير منتجًا حيًّا",
    cine_c3_s:"طيف، مسودة، وأفكار أخرى صارت مواقع يستخدمها الناس.",
    cine_gallery:"اذهب إلى معرض الأعمال",
    skip:"تخطَّ إلى المحتوى",
    fab_label:"جرّب النسخة السينمائية",
    exp_title:"اختر تجربتك السينمائية",
    exp1_t:"التجربة الأولى", exp1_d:"رحلة سينمائية تتحرك مع التمرير.",
    exp2_t:"التجربة الثانية: دفتر المطوّر", exp2_d:"دفتر تفاعلي تقلّب صفحاته بنفسك.",
    exp_close:"إغلاق",
    scroll:"مرّر للأسفل",
    about_tag:"من أنا",
    about_title:"مصمم يهتم بالتفاصيل الصغيرة التي تصنع فرقاً كبيراً",
    about_p1:"مصمم ومطوّر مواقع إلكترونية، أعمل على تحويل الأفكار إلى تجارب رقمية بصرية واضحة وسريعة الاستجابة. أومن بأن التصميم الجيد هو الذي يُفهم دون شرح.",
    about_p2:"على مدار السنوات الماضية عملت مع شركات ناشئة وأفراد على بناء مواقع تجمع بين الجمال البصري والأداء التقني، من الفكرة الأولى حتى الإطلاق.",
    stat1:"سنوات خبرة", stat2:"مشروع مُنجز", stat3:"عميل سعيد",
    skills_tag:"الأدوات", skills_title:"التقنيات التي أستخدمها يومياً",
    process_tag:"أسلوب العمل", process_title:"من الفكرة إلى موقع جاهز، بأربع خطوات",
    p1_t:"الاكتشاف", p1_d:"أبدأ بفهم أهدافك وجمهورك المستهدف قبل رسم أي خط.",
    p2_t:"التصميم", p2_d:"بناء واجهات واضحة ومتناسقة تعكس هوية علامتك التجارية.",
    p3_t:"التطوير", p3_d:"تحويل التصميم إلى موقع سريع ومتجاوب يعمل على كل الأجهزة.",
    p4_t:"الإطلاق", p4_d:"اختبار شامل ثم إطلاق الموقع مع متابعة ودعم بعد التسليم.",
    work_tag:"أعمال مختارة",  
    work_title:"مشاريع أفخر بها",
    w1_cat:"موقع تعليمي / تطبيق ويب",
    w1_t:"موقع مسودة التعليمي", 
    w1_d:"موقع تعليمي تفاعلي بتصميم بسيط وسريع أفتخر بأنه أول موقع لي أقوم بإنشائه من الفكرة للنشر.",
    w2_cat:"صفحة تعريفية", 
    w2_t:"موقع للمتحف المصري الكبير", 
    w2_d:"موقع تعريفي يعرض بعض المعلومات والآثار في المتحف المصري الكبير.",
    
    w3_cat:"موقع ثلاثي الأبعاد", 
    w3_t:"موقع عطور", 
    w3_d:"موقع عطور تفاعلي ثلاثي الأبعاد",
    
    w4_cat:"متجر إلكتروني · موقع شركة سماعات", 
    w4_t:"موقع نيترو", 
    w4_d:"موقع عصري ثلاثي الأبعاد لشركة سماعات رأس",
    
    w5_cat:"موقع ثلاثي الأبعاد", 
    w5_t:"موقع شركة طيران", 
    w5_d:"موقع شركة طيران مصرية ثلاثي الأبعاد",

    /* ▼▼▼ WORK-DETAILS (Arabic) — problem / solution for cards 2–5 ▼▼▼ */
    w2_problem:"صعوبة حصول الزائر المهتم بالتاريخ المصري على لمحة سريعة ومنظمة عن أبرز مقتنيات وآثار المتحف المصري الكبير في مكان واحد بسيط.",
    w2_solution_intro:"واجهة تعريفية تعرض معلومات وقطعاً أثرية مختارة بأسلوب واضح وسلس:",
    w2_sol1:"استعراض أبرز المعلومات حول المتحف المصري الكبير ومقتنياته.",
    w2_sol2:"تجربة تصفح خفيفة وسريعة مناسبة لمختلف الأجهزة.",

    w3_problem:"الاعتماد على الصور الثابتة في عرض العطور لا ينقل للعميل إحساساً حقيقياً بشكل الزجاجة وتفاصيلها البصرية قبل الشراء أو التفاعل.",
    w3_solution_intro:"تجربة تفاعلية ثلاثية الأبعاد لعرض العطور:",
    w3_sol1:"تدوير ومعاينة العطر ثلاثي الأبعاد لتفقد تفاصيل التصميم عن قرب.",
    w3_sol2:"واجهة تفاعلية حديثة تجعل استعراض المنتج أكثر جاذبية.",

    w4_problem:"صفحات المنتجات التقليدية لسماعات الرأس غالباً ما تكون جامدة ولا تبرز الطابع العصري وتفاصيل التصميم للشركة أو المتجر.",
    w4_solution_intro:"موقع ثلاثي الأبعاد يعرض سماعات الرأس بأسلوب عصري:",
    w4_sol1:"إبراز تصميم السماعات وهويتها البصرية عبر عرض ثلاثي الأبعاد.",
    w4_sol2:"تجربة عرض عصرية تساعد على تقديم المنتج بشكل جذاب ومميز.",

    w5_problem:"تقديم هوية شركة طيران بصفحات تقليدية قد يجعل تجربة التصفح أقل إلهاماً مقارنة بطبيعة السفر والطيران.",
    w5_solution_intro:"موقع ثلاثي الأبعاد يبرز هوية شركة طيران مصرية:",
    w5_sol1:"تقديم تجربة بصرية ثلاثية الأبعاد تمنح الموقع طابعاً مميزاً.",
    w5_sol2:"تصميم متجاوب يوضح هوية المشروع بوضوح وسرعة.",
    /* ▲▲▲ WORK-DETAILS (Arabic) ▲▲▲ */
    
    contact_title:"هل لديك مشروع في ذهنك؟",
    contact_sub:"راسلني وأخبرني عن فكرتك، ودعني أحوّلها إلى موقع حقيقي يليق بها.",
    contact_email:"راسلني الآن",
    /* ▼▼▼ WHY-US START (1/4) Arabic translations ▼▼▼ */
    nav_why:"ما يميزني",
    why_tag:"ما يميزني",
    why_title:"أربعة أسباب تجعل تجربتك أبسط وأسرع",
    why_sub:"من أول رسالة حتى تسليم موقعك، كل خطوة مصممة لتوفّر عليك الوقت والجهد والتعقيد.",
    why_price_from:"يبدأ من", why_price_unit:"ج.م",
    why_bar_others:"المنافسون", why_bar_us:"أنا",
    why1_t:"سعر أقل من المنافسين",
    why1_d:"أسعار تنافسية بأقل تكلفة ممكنة، ويصلك السعر النهائي واضحاً قبل أن أبدأ العمل.",
    why2_t:"سهولة في التعامل",
    why2_d:"صفحة إدخال بيانات واحدة وواضحة بدلاً من محادثات كثيرة ورسائل متبادلة. تملأ النموذج مرة واحدة وأبدأ العمل.",
    why3_t:"بدون تفاصيل تقنية معقدة",
    why3_d:"لا حاجة لفهم المصطلحات التقنية؛ أتولى الجانب التقني، وتركّز أنت على فكرتك ومحتواك.",
    why3_badge:"بسيط وواضح",
    why4_t:"موقعك في وقت قياسي",
    why4_d:"من الفكرة إلى موقع جاهز في وقت قياسي، عبر ثلاث مراحل واضحة: الخطة، ثم MVP، ثم الموقع النهائي.",
    why_stage1:"الخطة", why_stage3:"الموقع النهائي",
    /* ▲▲▲ WHY-US END (1/4) Arabic translations ▲▲▲ */
    roles:["مصمم واجهات ومواقع","مطوّر واجهات أمامية","خبير تجربة مستخدم"],

    pd_eyebrow:"نموذج بدء المشروع",
    pd_page_title:"بيانات المشروع",
    pd_sub:"املأ البيانات التالية وأرسلها، وسأراجعها وأتواصل معك في أقرب وقت.",
    pd_back:"الرئيسية",
    pd_user_tag:"بياناتك",
    pd_user_title:"معلومات التواصل",
    pd_name_label:"اسم صاحب المشروع",
    pd_name_ph:"مثال: زياد باشا",
    pd_email_label:"البريد الإلكتروني",
    pd_phone_label:"رقم الهاتف (اختياري)",
    pd_project_tag:"مشروعك",
    pd_project_title:"تفاصيل المشروع",
    pd_pname_label:"اسم المشروع",
    pd_pname_ph:"اكتب اسم المشروع",
    pd_logo_label:"شعار المشروع",
    pd_colors_label:"الألوان والخطوط",
    pd_video_label:"الفيديوهات",
    pd_figma_label:"تصاميمك على Figma",
    pd_content_label:"محتوى الموقع (النصوص التي ستكون في الموقع)",
    pd_none:"لا يوجد",
    pd_upload_cta:"اختر ملف",
    pd_no_file:"لم يتم اختيار ملف",
    pd_type_label:"نوع الموقع",
    pd_type_placeholder:"اختر نوع الموقع",
    pd_type_edu:"تعليمي",
    pd_type_store:"متجر إلكتروني",
    pd_type_personal:"موقع شخصي",
    pd_type_blog:"مدونة",
    pd_type_webapp:"تطبيق ويب",
    pd_type_company:"موقع تعريفي لشركة أو مؤسسة أو مكان",
    pd_type_error:"من فضلك اختر نوع الموقع",
    pd_style_label:"نمط الموقع",
    pd_style_normal:"عادي",
    pd_details_label:"تفاصيل أخرى (اختياري)",
    pd_details_ph:"أي شيء آخر تود إضافته...",
    pd_note1:"التعديلات المجانية: تعديل واحد فقط (يمكنك طلب المزيد).",
    pd_note2:"سأرسل إليك رسالة تأكيد تتضمن معلومات الموقع والسعر والوقت المتوقع، يرجى الرد عليها.",
    pd_note3:"يُدفع ١٥٪ مقدماً، وأسلّم الموقع على ثلاث مراحل (الخطة / MVP / الموقع النهائي).",
    pd_note4:"لست خبيرًا في قواعد البيانات أو الأمن السيبراني.",
    pd_pages_label:"عدد صفحات الموقع",
    pd_submit:"إرسال البيانات",
    pd_success_title:"تم استلام بياناتك 🎉",
    pd_success_sub:"وصلتني جميع التفاصيل، وسأتواصل معك قريباً جداً.",
    pd_error:"تعذّر إرسال البيانات. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.",
    pd_error_captcha:"فشل التحقق الأمني. أعد المحاولة بعد إكمال خانة \"أنا إنسان\".",
    pd_error_rate:"عدد المحاولات كبير. من فضلك حاول مرة أخرى بعد قليل.",
    pd_error_full:"استقبال الملفات متوقف مؤقتاً. أرسل البيانات بدون ملفات، أو تواصل معي مباشرة وسأستلمها منك.",
    pd_error_file:"تعذّر قبول أحد الملفات. استخدم صيغة مسموحة (صور، PDF، فيديو، نص، Figma) بحجم أقل من ٢٥ ميجا.",
    pd_price_main:"السعر يبدأ من ٣٠٠ ج.م (٦ $) فقط",
    pd_price_sub:"ملاحظة: السعر يزيد كلما زادت المهام المطلوبة وعدد الصفحات ونوع الموقع والتعديلات.",
    w1_problem_l:"المشكلة:",
    w1_problem:"التشتت الناتج عن خوارزميات يوتيوب، وضياع وقت الطلاب في البحث عن الملخصات والمواقع التعليمية.",
    w1_solution_l:"الحل:",
    w1_solution_intro:"موقع يوفّر:",
    w1_sol1:"مكان تضع فيه فيديوهاتك لمشاهدتها مباشرة.",
    w1_sol2:"مكتبة منظمة ومجانية من الملخصات والمواقع التعليمية.",
    more_btn:"المزيد",
    less_btn:"أقل",
    // داخل ar:
    w1_github:"الكود على GitHub",
    w6_cat:"أداة تصميم / تطبيق ويب",
    w6_t:"Color palettes",
    w6_d:"موقع يساعدك على اختيار الألوان المناسبة لتصاميمك مع قاعدة توزيع الألوان (٦٠٪ ، ٣٠٪ ، ١٠٪) مع صور معاينة ونسخ أكواد الألوان.",

    w6_t:"طيف - أنماط الألوان",
    w6_problem:"اختيار ألوان متناسقة للتصميم أمر صعب على كثيرين، وغالباً تبدو النتيجة مزدحمة أو غير متوازنة لعدم معرفة كيف تُوزَّع الألوان بين الأساسي والثانوي واللون المميز.",
    w6_solution_intro:"أداة تبسّط اختيار الألوان وتطبيقها:",
    w6_sol1:"لوحات ألوان مع قاعدة التوزيع ٦٠٪ و٣٠٪ و١٠٪ لتحقيق توازن بصري.",
    w6_sol2:"صور معاينة توضح شكل الألوان داخل التصميم، مع نسخ أكواد الألوان بنقرة واحدة.",
  },
  en: {
    nav_about:"About", nav_skills:"Skills", nav_process:"Process", nav_work:"Work", nav_contact:"Contact",
    hero_eyebrow:"Available for new projects",
    hero_name1:"Ziad", hero_name2:"Basha",
    hero_prefix:"// ",
    hero_cta1:"View my work", 
    hero_cta2:"Build your website🌱",
    cine_c1_t:"Every project starts with an idea",
    cine_c1_s:"It lands out of nowhere and leaves you no choice but to build it.",
    cine_c2_t:"We break the mold",
    cine_c2_s:"We dig through the chaos until we reach the core.",
    cine_c3_t:"Then it comes alive",
    cine_c3_s:"Taif, Moswada and more: ideas that became sites people use.",
    cine_gallery:"Explore the portfolio",
    skip:"Skip to content",
    fab_label:"Try the cinematic version",
    exp_title:"Choose your cinematic experience",
    exp1_t:"Experience one", exp1_d:"A cinematic journey that moves as you scroll.",
    exp2_t:"Experience two: Developer passport", exp2_d:"An interactive book you flip yourself (Arabic).",
    exp_close:"Close",
    scroll:"Scroll down",
    about_tag:"About me",
    about_title:"A designer who cares about the small details that make a big difference",
    about_p1:"I'm a web designer and developer, turning ideas into clear, fast, responsive digital experiences. I believe good design is design that needs no explanation.",
    about_p2:"Over the past years I've worked with startups and individuals to build websites that blend visual beauty with technical performance, from first sketch to launch.",
    stat1:"Years experience", 
    stat2:"Projects shipped", 
    stat3:"Happy clients",
    skills_tag:"Toolkit",  
    skills_title:"Technologies I use every day",
    process_tag:"How I work",
    process_title:"From idea to live website, in four steps",
    p1_t:"Discover", p1_d:"I start by understanding your goals and audience before drawing a single line.",
    p2_t:"Design", p2_d:"Building clear, consistent interfaces that reflect your brand identity.",
    p3_t:"Develop", p3_d:"Turning the design into a fast, responsive site that works on every device.",
    p4_t:"Launch", p4_d:"Full testing, then launch — with follow-up support after delivery.",
    work_tag:"Selected work",
    work_title:"Projects I'm proud of",
    w1_cat:"Educational  website / web app", 
    w1_t:"moswada-edu", 
    w1_d:"An interactive educational website with a simple and fast design. I'm proud that it's my first website, created from idea to publication.",
    w2_cat:"Informational page",
    w2_t:"Grand Egyptian Museum", 
    w2_d:"An informational website showcasing some information and artifacts in the Grand Egyptian Museum.",
    
    w3_cat:"3D website", 
    w3_t:"Rose perfume website", 
    w3_d:"Interactive 3d prefume website",
    
    w4_cat:"Company site . E-commerce", 
    w4_t:"Nitro headphone", 
    w4_d:"The website for the 3D headphones company is modern.",
    
    w5_cat:"3D website", 
    w5_t:"Airline website", 
    w5_d:"An Egyptian airline 3d website.",

    /* ▼▼▼ WORK-DETAILS (English) — problem / solution for cards 2–5 ▼▼▼ */
    w2_problem:"Visitors interested in Egyptian history struggle to get a quick, organized overview of the Grand Egyptian Museum's key collections and artifacts in one simple place.",
    w2_solution_intro:"An informational interface presenting selected facts and artifacts in a clear, smooth way:",
    w2_sol1:"Browse the key information about the Grand Egyptian Museum and its collections.",
    w2_sol2:"A light, fast browsing experience that suits all devices.",

    w3_problem:"Static photos of perfumes don't give customers a real sense of the bottle's shape and visual details before they buy or engage.",
    w3_solution_intro:"An interactive 3D experience for showcasing perfumes:",
    w3_sol1:"Rotate and inspect the perfume in 3D to examine the design details up close.",
    w3_sol2:"A modern interactive interface that makes browsing the product more engaging.",

    w4_problem:"Traditional headphone product pages are often static and fail to show off the modern character and design details of the company or store.",
    w4_solution_intro:"A 3D website that presents headphones in a modern style:",
    w4_sol1:"Highlight the headphones' design and visual identity through a 3D showcase.",
    w4_sol2:"A modern presentation experience that makes the product look attractive and distinctive.",

    w5_problem:"Presenting an airline's identity through conventional pages can make browsing less inspiring compared to the spirit of travel and flight.",
    w5_solution_intro:"A 3D website that highlights the identity of an Egyptian airline:",
    w5_sol1:"A 3D visual experience that gives the site a distinctive character.",
    w5_sol2:"A responsive design that conveys the project's identity clearly and quickly.",
    /* ▲▲▲ WORK-DETAILS (English) ▲▲▲ */
    
    contact_title:"Got a project in mind?",
    contact_sub:"Send me a message and tell me about your idea — let me turn it into a real website worthy of it.",
    contact_email:"Email me",
    /* ▼▼▼ WHY-US START (2/4) English translations ▼▼▼ */
    nav_why:"Why me",
    why_tag:"Why me",
    why_title:"Four reasons your project runs simpler and faster",
    why_sub:"From the first message to delivery, every step is designed to save you time, effort and complexity.",
    why_price_from:"From", why_price_unit:"EGP",
    why_bar_others:"Others", why_bar_us:"Me",
    why1_t:"Lower price than competitors",
    why1_d:"Competitive pricing at the lowest cost possible, with the final price clear before I start.",
    why2_t:"Easy to work with",
    why2_d:"One clear details form instead of endless chats and back-and-forth. Fill it once and I get started.",
    why3_t:"No heavy technical talk",
    why3_d:"No need to understand technical terms. I handle the technical side while you focus on your idea and content.",
    why3_badge:"Simple & clear",
    why4_t:"Your site in record time",
    why4_d:"From idea to a ready website in record time, through three clear stages: plan, MVP, then the final site.",
    why_stage1:"Plan", why_stage3:"Final site",
    /* ▲▲▲ WHY-US END (2/4) English translations ▲▲▲ */
    roles:["UI & Web Designer","Front-End Developer","UX Specialist"],

    pd_eyebrow:"Project kickoff form",
    pd_page_title:"Project Details",
    pd_sub:"Fill in the details below and send them over — I'll review everything and get back to you soon.",
    pd_back:"Home",
    pd_user_tag:"About you",
    pd_user_title:"Contact information",
    pd_name_label:"Project owner's name",
    pd_name_ph:"e.g. Ziad Basha",
    pd_email_label:"Email address",
    pd_phone_label:"Phone number (optional)",
    pd_project_tag:"Your project",
    pd_project_title:"Project details",
    pd_pname_label:"Project name",
    pd_pname_ph:"Write the project name",
    pd_logo_label:"Project logo",
    pd_colors_label:"Colors & fonts",
    pd_video_label:"Videos",
    pd_figma_label:"Your Figma designs",
    pd_content_label:"Website content (text in website)",
    pd_none:"None",
    pd_upload_cta:"Choose file",
    pd_no_file:"No file chosen",
    pd_type_label:"Website type",
    pd_type_placeholder:"Select website type",
    pd_type_edu:"Educational",
    pd_type_store:"E-commerce store",
    pd_type_personal:"Personal website",
    pd_type_blog:"Blog",
    pd_type_webapp:"Web app",
    pd_type_company:"Company / organization / place profile",
    pd_type_error:"Please choose a website type",
    pd_style_label:"Website style",
    pd_style_normal:"Standard",
    pd_details_label:"Other details (optional)",
    pd_details_ph:"Anything else you'd like to add...",
    pd_note1:"Free revisions: one only (you can add more).",
    pd_note2:"You'll receive a confirmation message with the site details, price, and estimated time — please reply to it.",
    pd_note3:"A 15% upfront payment is required, and the site is delivered in three stages (plan / MVP / final website).",
    pd_note4:"I'm not an expert in databases or cybersecurity.",
    pd_pages_label:"Number of site pages",
    pd_submit:"Send details",
    pd_success_title:"Your details are in 🎉",
    pd_success_sub:"Got everything — I'll be in touch very soon.",
    pd_error:"Couldn't send your details. Check your connection and try again.",
    pd_error_captcha:"Security check failed. Please complete the human check and try again.",
    pd_error_rate:"Too many attempts. Please try again in a little while.",
    pd_error_full:"File uploads are temporarily paused. Send your details without files, or contact me directly and I'll collect them from you.",
    pd_error_file:"One of the files couldn't be accepted. Use an allowed format (images, PDF, video, text, Figma) under 25 MB.",
    pd_price_main:"Prices start from 300 EGP ($6) only",
    pd_price_sub:"Note: the price increases with more requested tasks, more pages, the site type, and revisions.",
    w1_problem_l:"The problem:",
    w1_problem:"Distraction caused by YouTube's algorithms, and the time students lose searching for summaries and educational sites.",
    w1_solution_l:"The solution:",
    w1_solution_intro:"A website that offers:",
    w1_sol1:"A place to add your own videos and watch them directly.",
    w1_sol2:"An organized, free library of summaries and educational sites.",
    more_btn:"More",
    less_btn:"Less",
    // داخل en:
    w1_github:"Code on GitHub",
    w6_cat:"Design tool / web app",
    w6_t:"Taif - Color palettes",
    w6_d:"A website that helps you pick the right colors for your designs using the 60-30-10 color rule, with preview images and one-click color code copying.",

    w6_problem:"Choosing harmonious colors is hard for many people, and results often look crowded or unbalanced because it's unclear how to split colors between primary, secondary and accent.",
    w6_solution_intro:"A tool that simplifies picking and applying colors:",
    w6_sol1:"Color palettes with the 60-30-10 distribution rule for visual balance.",
    w6_sol2:"Preview images showing how the colors look in a design, plus one-click color code copying.",
  }
};

let currentLang = 'ar';

/* ▼▼▼ WHY-US START (3/4) event constant ▼▼▼ */
/** Fired after every language switch so independent modules (why-us.js) can re-render. */
const LANGUAGE_APPLIED_EVENT = 'app:language-applied';

/* ▲▲▲ WHY-US END (3/4) event constant ▲▲▲ */

function applyLang(lang){
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === 'ar') ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    if(translations[lang][key] !== undefined){ el.textContent = translations[lang][key]; }
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{
    const key = el.getAttribute('data-i18n-placeholder');
    if(translations[lang][key] !== undefined){ el.setAttribute('placeholder', translations[lang][key]); }
  });
  document.getElementById('langToggle').textContent = (lang === 'ar') ? 'EN' : 'AR';
  startRoleCycle();
  /* ▼▼▼ WHY-US START (4/4) notify why-us.js after a language switch ▼▼▼ */
  document.dispatchEvent(new CustomEvent(LANGUAGE_APPLIED_EVENT, { detail: { lang } }));
  /* ▲▲▲ WHY-US END (4/4) notify why-us.js ▲▲▲ */
}

document.getElementById('langToggle').addEventListener('click', ()=>{
  applyLang(currentLang === 'ar' ? 'en' : 'ar');
});

/* ============ ROLE TICKER ============ */
let roleIndex = 0, roleTimer = null;
function startRoleCycle(){
  const roleEl = document.getElementById('role-text');
  if(!roleEl) return;
  if(roleTimer) clearInterval(roleTimer);
  roleIndex = 0;
  const setRole = ()=>{
    const roles = translations[currentLang].roles;
    roleEl.style.opacity = 0;
    setTimeout(()=>{
      roleEl.textContent = roles[roleIndex % roles.length];
      roleEl.style.opacity = 1;
      roleIndex++;
    }, 350);
  };
  roleEl.style.transition = 'opacity .35s ease';
  setRole();
  roleTimer = setInterval(setRole, 3200);
}

/* ============ THEME ============ */
const themeIcon = document.getElementById('themeIcon');
function applyTheme(theme){
  document.documentElement.dataset.theme = theme;
  themeIcon.innerHTML = theme === 'dark'
    ? '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
}
document.getElementById('themeToggle').addEventListener('click', ()=>{
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

/* ============ SCROLL / NAV ============ */
const headerEl = document.getElementById('siteHeader');
window.addEventListener('scroll', ()=>{
  headerEl.classList.toggle('scrolled', window.scrollY > 40);
}, {passive:true});

/* ============ CURSOR GLOW ============ */
const glow = document.getElementById('glow');
const GLOW_EASING = 0.12;
const GLOW_SETTLE_DISTANCE_PX = 0.5;
const isTouchDevice = matchMedia('(hover:none)').matches;
const isLiteMode = document.documentElement.dataset.perf === 'lite'; // set by performance.js
let glowTargetX = 0, glowTargetY = 0, glowX = 0, glowY = 0, glowFrameId = null;

/** Eases the glow toward the pointer; stops requesting frames once it settles. */
function renderGlowFrame(){
  const deltaX = glowTargetX - glowX, deltaY = glowTargetY - glowY;
  glowX += deltaX * GLOW_EASING;
  glowY += deltaY * GLOW_EASING;
  glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%,-50%)`;
  const isSettled = Math.abs(deltaX) < GLOW_SETTLE_DISTANCE_PX && Math.abs(deltaY) < GLOW_SETTLE_DISTANCE_PX;
  glowFrameId = isSettled ? null : requestAnimationFrame(renderGlowFrame);
}

/** Records the pointer position and wakes the loop if it was idle. */
function handleGlowPointerMove(event){
  glowTargetX = event.clientX;
  glowTargetY = event.clientY;
  if(glowFrameId === null) glowFrameId = requestAnimationFrame(renderGlowFrame);
}

if(isTouchDevice || isLiteMode){
  glow.style.display = 'none';
} else {
  window.addEventListener('mousemove', handleGlowPointerMove, {passive:true});
}

/* ============ SCROLL REVEAL ============ */
const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
/* threshold 0 (not a ratio): a tall grid can never show 15% of itself on a short phone screen.
   Browsers without IntersectionObserver show everything immediately instead of throwing. */
const REVEAL_ROOT_MARGIN = '0px 0px -60px 0px';
if('IntersectionObserver' in window){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, {threshold:0, rootMargin:REVEAL_ROOT_MARGIN});
  revealEls.forEach(el=>io.observe(el));
} else {
  revealEls.forEach(el=>el.classList.add('in'));
}

/* ============ CUSTOM SELECT (نوع الموقع) ============ */
document.querySelectorAll('.custom-select').forEach(cs=>{
  const trigger = cs.querySelector('.cs-trigger');
  const valueEl = cs.querySelector('.cs-value');
  const hiddenInput = cs.querySelector('input[type=hidden]');
  const field = cs.closest('.field');

  trigger.setAttribute('aria-haspopup','listbox');
  trigger.setAttribute('aria-expanded','false');

  const closeList = ()=>{ cs.classList.remove('open'); trigger.setAttribute('aria-expanded','false'); };
  const openList = ()=>{
    document.querySelectorAll('.custom-select.open').forEach(o=>{ if(o!==cs) o.classList.remove('open'); });
    cs.classList.add('open'); trigger.setAttribute('aria-expanded','true');
  };

  trigger.addEventListener('click', (e)=>{
    e.stopPropagation();
    cs.classList.contains('open') ? closeList() : openList();
  });

  cs.querySelectorAll('.cs-option').forEach(opt=>{
    opt.addEventListener('click', ()=>{
      cs.querySelectorAll('.cs-option').forEach(o=>o.classList.remove('active'));
      opt.classList.add('active');
      hiddenInput.value = opt.dataset.value;
      valueEl.setAttribute('data-i18n', opt.getAttribute('data-i18n'));
      valueEl.textContent = opt.textContent;
      cs.classList.add('has-value');
      field && field.classList.remove('invalid');
      closeList();
    });
  });

  document.addEventListener('click', (e)=>{ if(!cs.contains(e.target)) closeList(); });
  document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeList(); });
});

/* ============ PROJECT-DATA FORM (optional uploads) ============ */
document.querySelectorAll('.upload-row input[type=file]').forEach(input=>{
  input.addEventListener('change', ()=>{
    const row = input.closest('.upload-row');
    const fname = row && row.querySelector('.file-name');
    if(!fname) return;
    if(input.files.length){
      fname.removeAttribute('data-i18n');
      fname.textContent = input.files[0].name;
    } else {
      fname.setAttribute('data-i18n','pd_no_file');
      fname.textContent = translations[currentLang].pd_no_file;
    }
  });
});

const pagesStepper = document.getElementById('pagesStepper');
if(pagesStepper){
  const pagesValueEl = document.getElementById('pagesValue');
  const pagesInputEl = document.getElementById('pagesInput');
  const decBtn = pagesStepper.querySelector('[data-action="dec"]');
  const incBtn = pagesStepper.querySelector('[data-action="inc"]');
  const MIN_PAGES = 1, MAX_PAGES = 6;
  let pagesCount = MIN_PAGES;

  function renderPages(){
    pagesValueEl.textContent = pagesCount;
    pagesInputEl.value = pagesCount;
    decBtn.disabled = (pagesCount <= MIN_PAGES);
    incBtn.disabled = (pagesCount >= MAX_PAGES);
  }
  decBtn.addEventListener('click', ()=>{
    if(pagesCount > MIN_PAGES){ pagesCount--; renderPages(); }
  });
  incBtn.addEventListener('click', ()=>{
    if(pagesCount < MAX_PAGES){ pagesCount++; renderPages(); }
  });
  renderPages();
}

document.querySelectorAll('.none-toggle').forEach(chk=>{
  const target = document.getElementById(chk.dataset.target);
  const row = chk.closest('.upload-row');
  const btnLabel = row && row.querySelector('.upload-btn');
  const fname = row && row.querySelector('.file-name');
  chk.addEventListener('change', ()=>{
    if(target) target.disabled = chk.checked;
    if(btnLabel) btnLabel.classList.toggle('is-disabled', chk.checked);
    if(chk.checked && target) target.value = '';
    if(chk.checked && fname){
      fname.setAttribute('data-i18n','pd_no_file');
      fname.textContent = translations[currentLang].pd_no_file;
    }
  });
});

const pdForm = document.querySelector('.pd-form');
if(pdForm){
  pdForm.addEventListener('submit', (e)=>{
    let valid = true;
    pdForm.querySelectorAll('.custom-select').forEach(cs=>{
      const hiddenInput = cs.querySelector('input[type=hidden]');
      const field = cs.closest('.field');
      if(!hiddenInput.value){
        valid = false;
        field && field.classList.add('invalid');
      }
    });
    if(!valid){
      e.preventDefault();
      const firstInvalid = pdForm.querySelector('.field.invalid .cs-trigger');
      if(firstInvalid){ firstInvalid.scrollIntoView({behavior:'smooth', block:'center'}); firstInvalid.focus(); }
      return;
    }
    const submitBtn = pdForm.querySelector('.pd-submit');
    if(submitBtn){ submitBtn.disabled = true; submitBtn.style.opacity = .6; }
  });
}

/* ▼▼▼ WORK-DETAILS START — collapses long project text behind a "more" button ▼▼▼ */
/* Markup: <div class="work-details" id="x">…</div> + <button class="work-more" aria-controls="x" aria-expanded="false" hidden>.
   Text taller than --work-details-collapsed-height (style.css) is clamped and the button is revealed.
   Re-measures after fonts load, on resize and on every language switch (LANGUAGE_APPLIED_EVENT).
   To remove: delete this block plus the WORK-DETAILS blocks in index.html / style.css. */
(() => {
  'use strict';

  /* ---------- Constants ---------- */
  const LOG_PREFIX = '[work-details]';
  const RESIZE_DEBOUNCE_MS = 150;
  const OVERFLOW_TOLERANCE_PX = 2; // sub-pixel rounding must not trigger a button
  const CLASS_CLAMPED = 'work-details--clamp';
  const CLASS_EXPANDED = 'is-expanded';
  const SELECTORS = Object.freeze({
    toggleButton: '.work-more',
  });

  /* ---------- Pure helper (unit-tested in work-details.test.js) ---------- */

  /**
   * Tells whether content is taller than its visible box.
   * @param {number} scrollHeight Full content height in px.
   * @param {number} clientHeight Visible box height in px.
   * @param {number} [tolerance] Allowed difference in px before it counts as overflow.
   * @returns {boolean} True when content is clipped; false for non-finite input.
   * @example isOverflowing(180, 120); // true
   */
  function isOverflowing(scrollHeight, clientHeight, tolerance = OVERFLOW_TOLERANCE_PX) {
    if (!Number.isFinite(scrollHeight) || !Number.isFinite(clientHeight)) return false;
    return scrollHeight - clientHeight > tolerance;
  }

  /* ---------- DOM behaviour ---------- */

  /**
   * Resolves the details element controlled by a button.
   * @param {HTMLElement} button Toggle button with an aria-controls attribute.
   * @returns {{button: HTMLElement, details: HTMLElement} | null} Pair, or null when markup is broken.
   */
  function resolvePair(button) {
    const detailsId = button.getAttribute('aria-controls');
    const details = detailsId ? document.getElementById(detailsId) : null;
    if (!details) {
      console.error(`${LOG_PREFIX} No element found for aria-controls="${detailsId}"`);
      return null;
    }
    return { button, details };
  }

  /**
   * Measures whether the text overflows the collapsed height.
   * Temporarily collapses an expanded block, then restores its state.
   * @param {HTMLElement} details Description container.
   * @returns {boolean} True when a "more" button is needed.
   */
  function measureOverflow(details) {
    const wasExpanded = details.classList.contains(CLASS_EXPANDED);
    details.classList.remove(CLASS_EXPANDED);
    details.classList.add(CLASS_CLAMPED);
    const overflowing = isOverflowing(details.scrollHeight, details.clientHeight);
    if (wasExpanded) details.classList.add(CLASS_EXPANDED);
    return overflowing;
  }

  /**
   * Syncs the visual state of one pair with the current layout.
   * @param {{button: HTMLElement, details: HTMLElement}} pair Button and its details.
   * @returns {void}
   */
  function refreshPair({ button, details }) {
    if (measureOverflow(details)) {
      button.hidden = false;
      return;
    }
    details.classList.remove(CLASS_CLAMPED, CLASS_EXPANDED);
    button.setAttribute('aria-expanded', 'false');
    button.hidden = true;
  }

  /**
   * Expands or collapses one description.
   * @param {{button: HTMLElement, details: HTMLElement}} pair Button and its details.
   * @returns {void}
   */
  function togglePair({ button, details }) {
    const willExpand = !details.classList.contains(CLASS_EXPANDED);
    details.classList.toggle(CLASS_EXPANDED, willExpand);
    button.setAttribute('aria-expanded', String(willExpand));
  }

  /**
   * Returns a debounced copy of a function.
   * @param {() => void} callback Function to delay.
   * @param {number} delayMs Quiet period in ms.
   * @returns {() => void} Debounced function.
   */
  function debounce(callback, delayMs) {
    let timerId = null;
    return () => {
      clearTimeout(timerId);
      timerId = setTimeout(callback, delayMs);
    };
  }

  /** Wires every toggle button; no-op on pages without one. @returns {void} */
  function initWorkDetails() {
    const pairs = Array.from(document.querySelectorAll(SELECTORS.toggleButton))
      .map(resolvePair)
      .filter(Boolean);
    if (pairs.length === 0) return;

    const refreshAll = () => pairs.forEach(refreshPair);
    pairs.forEach((pair) => pair.button.addEventListener('click', () => togglePair(pair)));

    refreshAll();
    window.addEventListener('resize', debounce(refreshAll, RESIZE_DEBOUNCE_MS), { passive: true });
    document.addEventListener(LANGUAGE_APPLIED_EVENT, refreshAll);
    // Web fonts change line breaks, so measure again once they are ready.
    document.fonts?.ready.then(refreshAll).catch((error) => {
      console.error(`${LOG_PREFIX} Could not wait for fonts:`, error);
    });
  }

  initWorkDetails();
})();
/* ▲▲▲ WORK-DETAILS END ▲▲▲ */

/* ▼▼▼ COMPAT-GUARD START — safety net for old phones (merged from compat-guard.js) ▼▼▼ */
/* If an element is still hidden after entering the viewport (the observers above or in why-us.js
   never fired), this adds `in` + `in-forced` itself. Where everything works it changes nothing.
   Styles: the COMPAT-GUARD block at the end of style.css.
   To remove: delete this block. */
(() => {
  'use strict';

  /* ---------- Constants ---------- */
  const LOG_PREFIX = '[compat-guard]';
  const REVEAL_TARGETS_SELECTOR = '.reveal, .reveal-stagger, .why-title, .why-grid';
  const COUNTER_SELECTOR = '.why-counter';
  const GRID_SELECTOR = '.why-grid';
  const CLASS_REVEALED = 'in';
  const CLASS_FORCED = 'in-forced';
  const VIEWPORT_ENTRY_RATIO = 0.92; // the element's top must be above 92% of the viewport height
  const FIRST_CHECK_DELAY_MS = 600;  // lets the normal observers act first
  const GUARD_COUNTER_LOCALES = Object.freeze({ ar: 'ar-EG', en: 'en-US' });
  const GUARD_DEFAULT_LOCALE = 'en-US';

  /* ---------- Pure helpers ---------- */

  /**
   * Whether an element's top edge has entered the viewport.
   * @param {{top:number, bottom:number}} rect Bounding rectangle.
   * @param {number} viewportHeight Viewport height in px.
   * @returns {boolean} True when it should already be visible.
   * @example hasEnteredViewport({ top: 300, bottom: 900 }, 600); // true
   */
  function hasEnteredViewport(rect, viewportHeight){
    if(!rect || !Number.isFinite(viewportHeight)) return false;
    return rect.top < viewportHeight * VIEWPORT_ENTRY_RATIO && rect.bottom > 0;
  }

  /**
   * Counter text for a UI language; plain digits if Intl is unavailable.
   * @param {number} value Target number.
   * @param {string} lang UI language code.
   * @returns {string} Localised number.
   */
  function formatCounter(value, lang){
    try {
      return new Intl.NumberFormat(GUARD_COUNTER_LOCALES[lang] ?? GUARD_DEFAULT_LOCALE).format(value);
    } catch(error) {
      console.warn(`${LOG_PREFIX} Intl unavailable, using plain digits:`, error);
      return String(value);
    }
  }

  /* ---------- DOM behaviour ---------- */

  /** Shows the final counter value when the animated one never started. */
  function settleCounters(){
    document.querySelectorAll(COUNTER_SELECTOR).forEach(counter=>{
      const target = Number(counter.dataset.countTo);
      if(counter.dataset.counted === 'true' || !Number.isFinite(target)) return;
      counter.dataset.counted = 'true';
      counter.textContent = formatCounter(target, currentLang);
    });
  }

  /**
   * Forces one element visible if the original observer missed it.
   * @param {HTMLElement} element Element to check.
   * @returns {boolean} True when it is revealed (so it can leave the watch list).
   */
  function forceRevealIfNeeded(element){
    if(element.classList.contains(CLASS_REVEALED)) return true;
    if(!hasEnteredViewport(element.getBoundingClientRect(), window.innerHeight)) return false;
    element.classList.add(CLASS_REVEALED, CLASS_FORCED);
    if(element.matches(GRID_SELECTOR)) settleCounters();
    return true;
  }

  /** Wires scroll/resize checks; no-op when there is nothing to watch. */
  function initCompatGuard(){
    let pending = Array.from(document.querySelectorAll(REVEAL_TARGETS_SELECTOR));
    if(pending.length === 0) return;

    let isScheduled = false;
    const check = ()=>{
      isScheduled = false;
      try {
        pending = pending.filter(element=>!forceRevealIfNeeded(element));
      } catch(error) {
        console.error(`${LOG_PREFIX} Check failed:`, error);
        pending = [];
      }
      if(pending.length === 0){
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
      }
    };
    const schedule = ()=>{
      if(isScheduled) return;
      isScheduled = true;
      (window.requestAnimationFrame || window.setTimeout)(check);
    };

    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule, {passive:true});
    setTimeout(check, FIRST_CHECK_DELAY_MS);
  }

  initCompatGuard();
})();
/* ▲▲▲ COMPAT-GUARD END ▲▲▲ */

/* ============ INIT ============ */
applyLang('ar');

/* ============ SCROLL TO TOP FUNCTIONALITY ============ */
const scrollTopBtn = document.getElementById('scrollTopBtn');

if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add('show');
    } else {
      scrollTopBtn.classList.remove('show');
    }
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}
