// Search titles and descriptions for every built page, English and Arabic.
// They replace the page's <title>, meta description, og:* and twitter:* text (the visible page is not affected).
// English: titles 50–60 characters ending in "| 99CloudTech", descriptions 150–160 characters.
// Arabic: titles 45–62, descriptions 120–160 (Google cuts by pixel width, and Arabic letters are narrower).
// `node build.js` warns about any entry outside those ranges.
// One block per page, named by the page slug ('' is the home page).
// Editing tip: keep the "| 99CloudTech" at the end of titles, and keep descriptions a full sentence or two.
// A new page without an entry here just uses the title/description written in its own page file.
module.exports = {
  '': {
    en: {title: 'Servers & Cloud Hosting in Egypt and Worldwide | 99CloudTech',
      desc: 'Dedicated servers, VPS, cloud hosting, colocation and SIP trunk in Egypt, USA, Germany, France, Finland and Singapore. Hosting since 2016, pay in EGP or USD.'},
    ar: {title: 'سيرفرات واستضافة سحابية في مصر وحول العالم | 99CloudTech',
      desc: 'سيرفرات مخصصة وVPS واستضافة سحابية وColocation وSIP Trunk في مصر وأمريكا وألمانيا وفرنسا وفنلندا وسنغافورة. نستضيف منذ 2016، والدفع بالجنيه أو الدولار.'}
  },
  'blog': {
    en: {title: 'Blog: Cloud Hosting, VPS & Server Guides | 99CloudTech',
      desc: 'Practical guides from the 99CloudTech team in Cairo on cloud hosting, choosing a VPS in Egypt, dedicated servers and setting up secure business email.'},
    ar: {title: 'المدونة: أدلة الاستضافة السحابية والسيرفرات | 99CloudTech',
      desc: 'أدلة عملية من فريق 99CloudTech في القاهرة عن الاستضافة السحابية، واختيار سيرفر VPS في مصر، والسيرفرات المخصصة، وإعداد بريد إلكتروني آمن للشركات.'}
  },
  'powerful-vds-in-egypt': {
    en: {title: 'Egypt VDS Hosting with SSD and EGP Payment | 99CloudTech',
      desc: 'Buy a powerful VDS in Egypt with SSD storage, dedicated resources and fast local connectivity. Pay in EGP, scale anytime and get quick setup from 99CloudTech.'},
    ar: {title: 'استضافة VDS في مصر بأقراص SSD والدفع بالجنيه | 99CloudTech',
      desc: 'اشترِ سيرفر VDS قويًا في مصر بأقراص SSD وموارد مخصصة واتصال محلي سريع. ادفع بالجنيه المصري، ووسّع مواردك في أي وقت، مع تجهيز سريع من 99CloudTech.'}
  },
  'dedicated-servers-in-egypt': {
    en: {title: 'Dedicated Bare Metal Servers in Egypt | 99CloudTech',
      desc: 'Rent dedicated bare metal servers in Egypt with Intel Xeon CPUs, flexible specs, quick provisioning and fast connectivity. No sharing and no restrictions.'},
    ar: {title: 'سيرفرات مخصصة Bare Metal في مصر بمعالجات Xeon | 99CloudTech',
      desc: 'استأجر سيرفرات مخصصة Bare Metal في مصر بمعالجات Intel Xeon ومواصفات مرنة وتجهيز سريع واتصال سريع. السيرفر ملكك بالكامل: لا مشاركة ولا منافسة ولا قيود.'}
  },
  'dedicated-servers-global': {
    en: {title: 'Dedicated Servers with SSD and Multiple IPs | 99CloudTech',
      desc: 'Powerful dedicated servers with SSD storage and multiple IPs in data centers around the world. Full control, privacy and resources for less with 99CloudTech.'},
    ar: {title: 'سيرفرات مخصصة بأقراص SSD وعناوين IP متعددة | 99CloudTech',
      desc: 'سيرفرات مخصصة قوية بأقراص SSD وعناوين IP متعددة في مراكز بيانات حول العالم. احصل على تحكم كامل وخصوصية وموارد أعلى بتكلفة أقل مع 99CloudTech.'}
  },
  'cloud-hosting-in-egypt': {
    en: {title: 'Cloud Hosting in Egypt with Flexible Scaling | 99CloudTech',
      desc: 'Enterprise cloud hosting in Egypt with advanced cPanel, flexible scaling, quick provisioning and fast connectivity, to the same standards as our global hosting.'},
    ar: {title: 'استضافة سحابية في مصر بموارد قابلة للتوسع | 99CloudTech',
      desc: 'استضافة سحابية للشركات في مصر مع لوحة cPanel متقدمة وتوسع مرن وتجهيز سريع واتصال سريع، بنفس المعايير العالية التي نطبقها في استضافتنا حول العالم.'}
  },
  'cloud-hosting': {
    en: {title: 'SSD Cloud Hosting in Germany, Finland & USA | 99CloudTech',
      desc: 'Fast SSD cloud servers in Germany, Finland and USA data centers with advanced cPanel, instant provisioning and flexible scaling. Launch your cloud server today.'},
    ar: {title: 'استضافة سحابية SSD في ألمانيا وفنلندا وأمريكا | 99CloudTech',
      desc: 'سيرفرات سحابية سريعة بأقراص SSD في مراكز بيانات ألمانيا وفنلندا وأمريكا، مع لوحة cPanel متقدمة وتجهيز فوري وتوسع مرن. شغّل سيرفرك السحابي اليوم.'}
  },
  'vps-hosting': {
    en: {title: 'VPS Hosting with SSD on 4 Continents | 99CloudTech',
      desc: 'Virtual private servers with dedicated resources, SSD storage and advanced cPanel in North America, Europe, Asia and Africa. Flexible scaling, quick setup.'},
    ar: {title: 'استضافة VPS بأقراص SSD وموارد مخصصة في 4 قارات | 99CloudTech',
      desc: 'سيرفرات افتراضية خاصة بموارد مخصصة وأقراص SSD ولوحة cPanel متقدمة في أمريكا الشمالية وأوروبا وآسيا وأفريقيا، مع توسع مرن وتجهيز سريع لمشروعك.'}
  },
  'colocation-in-egypt': {
    en: {title: 'Certified Colocation in Egypt, 6+ Data Centers | 99CloudTech',
      desc: 'Colocate your servers in more than 6 Egypt data centers, from a single cabinet to a private cage. Secure, certified facilities with plans for every budget.'},
    ar: {title: 'Colocation في أكثر من 6 مراكز بيانات بمصر | 99CloudTech',
      desc: 'استضف سيرفراتك في أكثر من 6 مراكز بيانات في مصر، من كابينة واحدة إلى قفص خاص مصمم لك. منشآت آمنة ومعتمدة، وباقات بأسعار تناسب كل تطبيق وكل ميزانية.'}
  },
  'sip-trunk-in-egypt': {
    en: {title: 'SIP Trunk Egypt: Business VoIP & DID Numbers | 99CloudTech',
      desc: 'Reliable SIP trunk services in Egypt for business phone calls: Egyptian DID numbers, scalable call sessions and low-latency local VoIP from 99CloudTech.'},
    ar: {title: 'SIP Trunk في مصر: VoIP للشركات وأرقام DID | 99CloudTech',
      desc: 'خدمات SIP Trunk موثوقة في مصر لمكالمات الشركات: أرقام DID مصرية، وجلسات اتصال قابلة للتوسع، وVoIP محلي بزمن استجابة منخفض من 99CloudTech.'}
  },
  'servers-hardware-in-egypt': {
    en: {title: 'Server Hardware in Egypt, Ready in 3 Days | 99CloudTech',
      desc: '99CloudTech supplies new and refurbished servers in Egypt for data centers, plus network devices, cables, racks and accessories, ready in 3 business days.'},
    ar: {title: 'أجهزة سيرفرات في مصر جاهزة خلال 3 أيام عمل | 99CloudTech',
      desc: 'توفر 99CloudTech في مصر سيرفرات جديدة ومجددة لمراكز البيانات، إلى جانب أجهزة الشبكات والكابلات والكبائن والإكسسوارات، وكلها جاهزة خلال 3 أيام عمل.'}
  },
  'data-center-locations': {
    en: {title: 'Data Center Locations and POPs Worldwide | 99CloudTech',
      desc: 'Find 99CloudTech POPs and data center locations in Egypt, USA, Germany, France, Finland and Singapore, with services that meet your current and future needs.'},
    ar: {title: 'مواقع مراكز البيانات ونقاط التواجد حول العالم | 99CloudTech',
      desc: 'تعرّف على نقاط تواجد ومراكز بيانات 99CloudTech في مصر وأمريكا وألمانيا وفرنسا وفنلندا وسنغافورة، بخدمات تلبي احتياجاتك الحالية والمستقبلية.'}
  },
  'data-center-services': {
    en: {title: 'Data Center Services in Egypt and Worldwide | 99CloudTech',
      desc: 'Colocation, hardware, interconnection and IT asset disposal services in Tier 3 and Tier 4 data centers in Egypt, with smart hands on site 24/7 from 99CloudTech.'},
    ar: {title: 'خدمات مراكز البيانات في مصر وحول العالم | 99CloudTech',
      desc: 'خدمات استضافة الأجهزة وتوريدها والربط والتخلص الآمن من الأصول التقنية في مراكز بيانات Tier 3 وTier 4 في مصر، مع Smart Hands على مدار الساعة من 99CloudTech.'}
  },
  'data-center-specifications': {
    en: {title: 'Data Center Specifications and ISO Standards | 99CloudTech',
      desc: 'See the specifications of the data centers 99CloudTech operates in, chosen to meet the highest industry and ISO standards for reliable and secure hosting.'},
    ar: {title: 'مواصفات مراكز البيانات ومعايير ISO المعتمدة | 99CloudTech',
      desc: 'تعرّف على مواصفات مراكز البيانات التي تعمل فيها 99CloudTech، والمختارة بعناية لتلبي أعلى معايير الصناعة ومنظمة ISO من أجل استضافة موثوقة وآمنة.'}
  },
  'contact-us': {
    en: {title: 'Contact Us: Hosting Sales & Support in Cairo | 99CloudTech',
      desc: 'Talk to 99CloudTech sales or support about servers, cloud hosting, colocation or SIP trunk. Call +20 (109) 733-9949, email us or send a message from this page.'},
    ar: {title: 'تواصل معنا: مبيعات ودعم الاستضافة في القاهرة | 99CloudTech',
      desc: 'تواصل مع فريق مبيعات أو دعم 99CloudTech بخصوص السيرفرات أو الاستضافة السحابية أو Colocation أو SIP Trunk. اتصل بنا أو أرسل رسالتك من هذه الصفحة.'}
  },
  'privacy-policy': {
    en: {title: 'Privacy Policy and Cookies | 99CloudTech',
      desc: 'How 99CloudTech collects, uses and protects your personal data on 99cloudtech.com, the cookies we use, your choices and your rights.'}
  },
  'terms-of-service': {
    en: {title: 'Terms of Service for Hosting Services | 99CloudTech',
      desc: 'Read the 99CloudTech Terms of Service: the agreement that governs your use of our hosting, server, cloud, colocation and SIP trunk services and your account.'}
  },
  /* blog posts: only the search title changes; the article's own heading stays as written */
  'cloud-hosting-for-enterprises': {
    en: {title: 'Cloud Hosting Benefits for Enterprises | 99CloudTech',
      desc: 'Cloud hosting brings scalability, flexibility and cost efficiency to enterprises of every size. Learn the key benefits and why your business should switch.'},
    ar: {title: 'مزايا الاستضافة السحابية للشركات الكبيرة | 99CloudTech',
      desc: 'توفر الاستضافة السحابية قابلية التوسع والمرونة وكفاءة التكلفة للشركات بكل أحجامها. تعرّف على أهم مزاياها، ولماذا يجب أن تنتقل شركتك إليها الآن.'}
  },
  'how-to-set-up-secure-besiness-email-cloud-hosting': {
    en: {title: 'Set Up Secure Business Email on Cloud Hosting | 99CloudTech',
      desc: 'Learn how to set up secure business email on cloud hosting with full mailbox control, SPF and DKIM records and high delivery rates, explained step by step.'},
    ar: {title: 'إعداد بريد آمن للشركات على الاستضافة السحابية | 99CloudTech',
      desc: 'تعلّم كيف تُعد بريدًا آمنًا لشركتك على الاستضافة السحابية مع تحكم كامل في صناديق البريد، وبروتوكولات SPF/DKIM، ونسب وصول عالية مع 99CloudTech.'}
  },
  'how-to-choose-the-right-egypt-vps': {
    en: {title: 'How to Choose the Right VPS in Egypt: A Guide | 99CloudTech',
      desc: 'From server performance and uptime guarantees to customer support and pricing, this guide will help you find the best Egypt VPS provider for your website.'},
    ar: {title: 'كيف تختار سيرفر VPS المناسب في مصر: دليل عملي | 99CloudTech',
      desc: 'من أداء السيرفر وضمانات وقت التشغيل إلى دعم العملاء والأسعار، يساعدك هذا الدليل في العثور على أفضل مزوّد VPS في مصر لموقعك.'}
  },
  'host-your-website-using-dedicated-servers': {
    en: {title: 'Why Host Your Website on a Dedicated Server | 99CloudTech',
      desc: 'As your business grows, cloud servers or shared hosting may stop meeting your needs. Learn when a dedicated server becomes the best choice for your website.'},
    ar: {title: 'لماذا تستضيف موقعك على سيرفر مخصص؟ ومتى؟ | 99CloudTech',
      desc: 'مع توسع أعمالك، قد لا تعود السيرفرات السحابية أو الاستضافة المشتركة كافية لاحتياجاتك. إليك متى يكون السيرفر المخصص هو الحل الأمثل لموقعك.'}
  },
  'what-is-a-dedicated-server': {
    en: {title: 'What Is a Dedicated Server and How It Works | 99CloudTech',
      desc: 'A dedicated server is a physical server reserved only for your website and its needs. Learn how a dedicated server works, its benefits and when you need one.'},
    ar: {title: 'ما هو السيرفر المخصص وكيف يعمل ومتى تحتاجه؟ | 99CloudTech',
      desc: 'السيرفر المخصص سيرفر فعلي محجوز لموقعك واحتياجاته وحدها. تعرّف على طريقة عمل السيرفر المخصص ومزاياه، ومتى تحتاج إليه لموقعك أو تطبيقك.'}
  }
};
