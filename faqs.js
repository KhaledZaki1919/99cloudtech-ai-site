// Short FAQ blocks for pages that had none, in English and Arabic.
// Each answer stands on its own (40–60 words) so search engines and AI answer engines can quote it as is.
// The Arabic pages pick up the translations automatically (see i18n/ar-30-faqs.js); the Arabic home page uses `ar` directly.
// Every fact here comes from the site's own pages; check it there before changing it.
module.exports = {
  // Each FAQ is 4 lines: [English question, English answer, Arabic question, Arabic answer]. Keep both languages in sync.
  home: [
    ['What does 99CloudTech do?',
      '99CloudTech is a hosting company based in Cairo, Egypt, serving startups and SMEs since 2016. It provides dedicated servers, VPS and VDS servers, cloud hosting, colocation, SIP trunk voice services and data center hardware, both in Egypt and in data centers abroad, including the USA, Germany, France, Finland and Singapore.',
      'ما الذي تقدمه 99CloudTech؟',
      '99CloudTech شركة استضافة مقرها القاهرة، تخدم الشركات الناشئة والصغيرة والمتوسطة منذ 2016. تقدم السيرفرات المخصصة وسيرفرات VPS وVDS والاستضافة السحابية واستضافة الأجهزة (Colocation) وخدمات SIP Trunk الصوتية وأجهزة مراكز البيانات، في مصر وفي مراكز بيانات بالخارج تشمل أمريكا وألمانيا وفرنسا وفنلندا وسنغافورة.'],
    ['Where are 99CloudTech servers located?',
      '99CloudTech hosts servers in more than 10 locations across Europe, North America, Asia and Egypt, including Germany, France, Finland, the USA and Singapore. In Egypt it has points of presence in Cairo, New Cairo, Giza and El Shorouk. Customers choose the location closest to their users to get lower latency.',
      'أين توجد سيرفرات 99CloudTech؟',
      'تستضيف 99CloudTech السيرفرات في أكثر من 10 مواقع في أوروبا وأمريكا الشمالية وآسيا ومصر، منها ألمانيا وفرنسا وفنلندا وأمريكا وسنغافورة. وفي مصر لديها نقاط تواجد في القاهرة والقاهرة الجديدة والجيزة والشروق. ويختار العميل الموقع الأقرب لمستخدميه للحصول على زمن استجابة أقل.'],
    ['Can I pay for hosting in Egyptian pounds?',
      'Yes. 99CloudTech accepts payment in Egyptian pounds (EGP) or US dollars (USD) for its hosting services, both in Egypt and abroad. Customers pay by Visa, Mastercard, PayPal, Paymob or Kashier through the 99CloudTech client area, so Egyptian companies can buy local or international servers in their own currency.',
      'هل يمكنني الدفع بالجنيه المصري؟',
      'نعم. تقبل 99CloudTech الدفع بالجنيه المصري أو بالدولار الأمريكي لخدمات الاستضافة في مصر وخارجها. ويدفع العملاء عبر Visa أو Mastercard أو PayPal أو Paymob أو Kashier من خلال منطقة العملاء في 99CloudTech، فتستطيع الشركات المصرية شراء سيرفرات محلية أو دولية بعملتها.'],
    ['How fast can I get a server, and when is support available?',
      'VPS and cloud servers are provisioned quickly after you order, and 99CloudTech can deliver a requested number of dedicated servers within 3 business days. The support team is available 24/7, with smart hands on site in the data center, so customers never need to send their own engineers.',
      'ما سرعة تجهيز السيرفر، ومتى يتوفر الدعم الفني؟',
      'تُجهَّز سيرفرات VPS والسيرفرات السحابية بسرعة بعد الطلب، ويمكن لـ 99CloudTech تسليم العدد المطلوب من السيرفرات المخصصة خلال 3 أيام عمل. وفريق الدعم متاح على مدار الساعة طوال الأسبوع، مع فنيين داخل مركز البيانات، فلا يحتاج العميل أبدًا إلى إرسال مهندسيه.']
  ],
  'colocation-in-egypt': [
    ['What is colocation in Egypt?',
      'Colocation means placing your own servers and network equipment inside a professional data center instead of your office. With 99CloudTech colocation in Egypt, you rent space from a single cabinet to a private cage in Tier 3 and Tier 4 facilities, with reliable power, physical security and carrier-neutral connectivity.',
      'ما هي استضافة الأجهزة (Colocation) في مصر؟',
      'استضافة الأجهزة تعني وضع سيرفراتك وأجهزة الشبكة الخاصة بك داخل مركز بيانات احترافي بدلًا من مكتبك. ومع خدمة Colocation من 99CloudTech في مصر، تستأجر مساحة تبدأ من كابينة واحدة وتصل إلى قفص خاص في منشآت Tier 3 وTier 4، مع طاقة موثوقة وتأمين فعلي واتصال محايد بين مزودي الإنترنت.'],
    ['Which certifications do the colocation data centers have?',
      'The Egyptian data centers used for 99CloudTech colocation are rated Tier 3 and Tier 4 and certified to ISO 27001 for information security and ISO 22301 for business continuity. Power circuits and infrastructure are configured for maximum uptime, and 99CloudTech targets more than 99.99% uptime for colocated equipment.',
      'ما الشهادات التي تحملها مراكز البيانات؟',
      'مراكز البيانات المصرية التي تستخدمها 99CloudTech لاستضافة الأجهزة مصنفة Tier 3 وTier 4، وحاصلة على شهادة ISO 27001 لأمن المعلومات وISO 22301 لاستمرارية الأعمال. وتُضبط دوائر الطاقة والبنية التحتية لتحقيق أعلى وقت تشغيل، وتستهدف 99CloudTech وقت تشغيل يزيد على 99.99% للأجهزة المستضافة.'],
    ['Do I need to send my own engineers to the data center?',
      'No. 99CloudTech provides smart hands support on site 24/7, so its technicians can install, reboot, cable or replace equipment for you. You keep full control of your servers and connections through private demarcation, while the team handles the physical work inside the Egyptian data center on your behalf.',
      'هل أحتاج إلى إرسال مهندسيّ إلى مركز البيانات؟',
      'لا. توفر 99CloudTech خدمة Smart Hands داخل الموقع على مدار الساعة، فيستطيع فنيوها تركيب الأجهزة أو إعادة تشغيلها أو توصيل كابلاتها أو استبدالها نيابةً عنك. وتحتفظ بالتحكم الكامل في سيرفراتك واتصالاتك عبر نقطة فصل خاصة، بينما يتولى الفريق العمل الفعلي داخل مركز البيانات في مصر.'],
    ['Where are the colocation facilities in Egypt?',
      '99CloudTech offers colocation in more than 6 data centers in Egypt, with points of presence in Cairo, New Cairo, Giza and El Shorouk. You choose the facility and network provider that best suit your application, latency needs and budget, with space ranging from a single rack unit to full racks.',
      'أين توجد منشآت استضافة الأجهزة في مصر؟',
      'تقدم 99CloudTech استضافة الأجهزة في أكثر من 6 مراكز بيانات في مصر، مع نقاط تواجد في القاهرة والقاهرة الجديدة والجيزة والشروق. وتختار المنشأة ومزود الشبكة الأنسب لتطبيقك واحتياجات زمن الاستجابة وميزانيتك، بمساحات تبدأ من وحدة واحدة (1U) وتصل إلى كبائن كاملة.']
  ],
  'sip-trunk-in-egypt': [
    ['What is a SIP trunk?',
      "A SIP trunk replaces traditional phone lines with VoIP, so your PBX or softphone makes and receives calls over the internet. With 99CloudTech's SIP trunk in Egypt, you get Egyptian phone numbers (DIDs) at local call rates, compatible with most PBX platforms such as Asterisk, FreePBX, 3CX, Cisco and Yeastar.",
      'ما هو SIP Trunk؟',
      'يستبدل SIP Trunk خطوط الهاتف التقليدية بتقنية VoIP، فيجري نظام PBX أو برنامج الاتصال لديك المكالمات ويستقبلها عبر الإنترنت. ومع خدمة SIP Trunk من 99CloudTech في مصر تحصل على أرقام هواتف مصرية (DID) بأسعار المكالمات المحلية، متوافقة مع أغلب أنظمة PBX مثل Asterisk وFreePBX و3CX وCisco وYeastar.'],
    ['Can I get Egyptian phone numbers for my business?',
      'Yes. 99CloudTech provides local virtual Egyptian phone numbers (DIDs) for cities such as Cairo, Alexandria and Giza. Your business shows an authentic Egyptian caller ID, which builds trust with local customers, and you can add more numbers on demand as your company or call center grows.',
      'هل يمكنني الحصول على أرقام هواتف مصرية لشركتي؟',
      'نعم. توفر 99CloudTech أرقامًا مصرية افتراضية محلية (DID) لمدن مثل القاهرة والإسكندرية والجيزة. ويظهر لشركتك رقم متصل مصري حقيقي يبني الثقة مع العملاء المحليين، ويمكنك إضافة أرقام جديدة عند الحاجة مع نمو شركتك أو مركز الاتصال الخاص بك.'],
    ['How many simultaneous calls does the SIP trunk support?',
      'You can start with a single call channel and scale up to more than 100 concurrent call sessions as your call volume grows. Extra channels and numbers are added on demand, so you pay only for the capacity your business uses, with transparent billing and no hidden fees.',
      'كم عدد المكالمات المتزامنة التي يدعمها SIP Trunk؟',
      'يمكنك البدء بقناة اتصال واحدة والتوسع حتى أكثر من 100 جلسة اتصال متزامنة مع زيادة حجم مكالماتك. وتُضاف القنوات والأرقام الإضافية عند الطلب، فتدفع فقط مقابل السعة التي تستخدمها شركتك، مع فواتير واضحة وبدون رسوم خفية.'],
    ['Can I make international calls with an Egyptian SIP trunk?',
      'Yes. The 99CloudTech SIP trunk lets you call local Egyptian numbers and international numbers from the same account. The service is hosted in top-tier Egyptian data centers with optimized routing and 24/7 monitoring, which keeps latency low and voice quality high for calls inside Egypt and abroad.',
      'هل يمكنني إجراء مكالمات دولية عبر SIP Trunk مصري؟',
      'نعم. يتيح لك SIP Trunk من 99CloudTech الاتصال بالأرقام المصرية المحلية والأرقام الدولية من الحساب نفسه. والخدمة مستضافة في مراكز بيانات مصرية من الفئة الأولى مع توجيه محسّن ومراقبة على مدار الساعة، ما يحافظ على زمن استجابة منخفض وجودة صوت عالية للمكالمات داخل مصر وخارجها.']
  ],
  'servers-hardware-in-egypt': [
    ['What server hardware can I buy or lease in Egypt?',
      '99CloudTech sells and leases original HPE and Dell servers, Arista network switches, 42U racks, and cables and accessories such as fiber, Ethernet, DAC, SFP and QSFP+ modules and smart PDUs. RAM and storage are fully customizable for each server, and equipment comes with a one-year hardware guarantee.',
      'ما أجهزة السيرفرات التي يمكنني شراؤها أو استئجارها في مصر؟',
      'تبيع 99CloudTech وتؤجر سيرفرات HPE وDell أصلية، وسويتشات شبكات Arista، وكبائن 42U، وكابلات وإكسسوارات مثل الألياف الضوئية والإيثرنت ووحدات DAC وSFP وQSFP+ ووحدات توزيع الطاقة الذكية. ويمكن تخصيص الذاكرة والتخزين بالكامل لكل سيرفر، وتأتي الأجهزة بضمان لمدة عام.'],
    ['How long does server hardware delivery take in Egypt?',
      'Equipment is delivered within 3 business days to any data center in Egypt. Because 99CloudTech receives original equipment shipped directly from vendors, customers avoid customs delays, long lead times and supply chain problems, and get their data center ready for deployment in a few days instead of months.',
      'كم يستغرق توصيل أجهزة السيرفرات في مصر؟',
      'تُسلَّم الأجهزة خلال 3 أيام عمل إلى أي مركز بيانات في مصر. ولأن 99CloudTech تستلم أجهزة أصلية تُشحن مباشرة من المصنّعين، يتجنب العملاء مشكلات الجمارك وطول مدة التوريد وسلاسل الإمداد، ويصبح مركز البيانات جاهزًا للتشغيل خلال أيام قليلة بدلًا من شهور.'],
    ['Does 99CloudTech build private or hybrid clouds?',
      'Yes. Besides supplying hardware, 99CloudTech builds private, public and hybrid clouds. Racks arrive fully equipped with original HPE servers and Arista switches, with power, Ethernet and fiber cables already connected, so your infrastructure is ready for deployment as soon as it reaches the data center.',
      'هل تبني 99CloudTech سحابات خاصة أو هجينة؟',
      'نعم. إلى جانب توريد الأجهزة، تبني 99CloudTech السحابات الخاصة والعامة والهجينة. وتصل الكبائن مجهزة بالكامل بسيرفرات HPE وسويتشات Arista أصلية، مع توصيل كابلات الطاقة والإيثرنت والألياف الضوئية مسبقًا، فتكون بنيتك التحتية جاهزة للتشغيل فور وصولها إلى مركز البيانات.']
  ]
};
