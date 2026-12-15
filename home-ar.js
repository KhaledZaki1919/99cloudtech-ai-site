// HOME (Arabic) — /ar/ — same structure as home.js, RTL, Dubai font
const fs = require('fs'), path = require('path');
const L = require('./lib');
const {ico, tickSvg, arrowSvg, shead} = L;
const posts = require('./posts');

const home = {
  slug: '', lang: 'ar', scripts: ['loader', 'globe'],
  title: 'سيرفرات قوية في 6 دول حول العالم | 99CloudTech',
  desc: '99CloudTech تقدم سيرفرات مخصصة وسحابية وVPS قوية في مصر وأمريكا وألمانيا وفرنسا وفنلندا، مع الدفع بالجنيه المصري أو الدولار ودعم فني على مدار الساعة.',
  loader: fs.readFileSync(path.join(__dirname, 'loader.html'), 'utf8')
    .replace('<span>VDS servers · Egypt</span>', '<span>نستضيف منذ 2016</span>')
    .replace('<span>Loading <b id="ldPct">0</b>%</span>', '<span>جارٍ التحميل <b id="ldPct" class="ltr">0</b>%</span>'),
  jsonld: {'@context': 'https://schema.org', '@type': 'Organization', name: '99CloudTech', legalName: '99CloudTech LLC', foundingDate: '2016', url: 'https://99cloudtech.com/ar/', logo: 'https://99cloudtech.com/img/logo.png', email: 'support@99cloudtech.com', telephone: '+20 109 733 9949',
    address: {'@type': 'PostalAddress', streetAddress: '3 Makram Ebid, Nasr city', addressLocality: 'Cairo', addressCountry: 'EG'},
    sameAs: ['https://www.linkedin.com/company/99cloudtech', 'https://www.facebook.com/99cloudtech/', 'https://twitter.com/99cloudtech/']}
};

const check = t => `<li><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#E3EEFF"/><path d="m6 10.5 2.6 2.5L14 7.5" fill="none" stroke="#1A6BDE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t}</li>`;

const body = c => {
  const SVC = [
    {k: 'السيرفرات المخصصة', ic: 'server', p: 'سيرفرات Bare Metal بمعالجات Intel Xeon داخل مصر، وسيرفرات مخصصة قوية في أمريكا وألمانيا وفرنسا وفنلندا. Intel – AMD – ARM.', links: [['داخل مصر', 'dedicated-servers-in-egypt'], ['حول العالم', 'dedicated-servers-global']], big: 1},
    {k: 'الاستضافة السحابية', ic: 'cloud', p: 'سحابة عالية الإتاحة داخل مصر، وسيرفرات سحابية في ألمانيا وفنلندا وأمريكا مع أكثر من 30 تطبيقًا جاهزًا للتثبيت.', links: [['سحابة مصر', 'cloud-hosting-in-egypt'], ['السحابة العالمية', 'cloud-hosting']]},
    {k: 'سيرفرات VPS / VDS', ic: 'layers', p: 'معالج vCPU مشترك أو مخصص، بنظام Linux أو Windows، والدفع بالجنيه المصري أو الدولار.', links: [['VPS / VDS في مصر', 'powerful-vds-in-egypt'], ['VPS حول العالم', 'vps-hosting']]},
    {k: 'استضافة الأجهزة (Colocation)', ic: 'rack', p: 'من 1U حتى كبائن كاملة في مراكز بيانات Tier 3 وTier 4 داخل مصر، حاصلة على شهادتي ISO 27001 و22301.', links: [['Colocation في مصر', 'colocation-in-egypt']]},
    {k: 'SIP Trunk (VoIP)', ic: 'phone', p: 'أرقام DID مصرية وجلسات مكالمات قابلة للتوسع لسنترال PBX الخاص بك، مستضافة داخل مصر.', links: [['SIP Trunk مصر', 'sip-trunk-in-egypt']]},
    {k: 'أجهزة السيرفرات', ic: 'box', p: 'شراء أو تأجير سيرفرات HPE وDell أصلية وأجهزة شبكات وكبائن 42U، مع التسليم خلال 3 أيام عمل.', links: [['أجهزة السيرفرات', 'servers-hardware-in-egypt']]}
  ];
  const STEPS = [
    ['التخطيط', 'sliders', 'يساعدك خبراؤنا على اختيار الباقة المثالية لاحتياجاتك، سواء كان موقعًا واحدًا عالي الأداء أو مجموعة كاملة من المواقع.'],
    ['التنفيذ', 'truck', 'نجهّز الإعدادات المطلوبة ونسلّمك عدد السيرفرات الذي تحتاجه خلال 3 أيام عمل فقط.'],
    ['الدعم', 'headset', 'فريقنا متاح على مدار الساعة طوال الأسبوع، مع فنيين في الموقع فلا تحتاج لإرسال مهندسيك.'],
    ['الإيقاف', 'power', 'عندما تخرج السيرفرات من الخدمة، نتولى نحن إيقاف الأجهزة القديمة وتفكيكها.'],
    ['إعادة التدوير', 'recycle', 'إعادة تدوير صديقة للبيئة، مع ثقة كاملة بأن كل الأجهزة الحاملة للبيانات تم مسحها بالطريقة الصحيحة.']
  ];
  const PARTNERS = ['HPE', 'Dell', 'Arista', 'Aruba Networks', 'Vodafone', 'Orange', 'TE Data', 'Etisalat', 'Noor', 'Raya Data Center', 'VMware', 'Proxmox', 'OpenStack', 'cPanel', 'Plesk'];
  return `<section class="hero home" id="top">
  <div class="wrap">
    <div>
      <p class="badge rv"><b><span class="dot" aria-hidden="true"></span>منذ 2016</b>وايومنغ، أمريكا · القاهرة، مصر</p>
      <h1 class="rv" style="--i:1">نستضيف أعمالك <span class="hl">من القاهرة</span> إلى <span class="uline">4 قارات<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 8C50 2 120 2 197 6"/></svg></span></h1>
      <p class="lede rv" style="--i:2">99CloudTech مزوّد رائد لخدمات الاستضافة للشركات الناشئة والصغيرة والمتوسطة. نحن وجهتك الواحدة لكل ما تحتاجه على الإنترنت: سيرفرات، وسحابة، واستضافة أجهزة، وخدمات صوتية، في مصر وحول العالم.</p>
      <div class="ctas rv" style="--i:3">
        <a class="btn btn-primary" href="#what-we-do">اكتشف خدماتنا ${arrowSvg}</a>
        <a class="btn btn-ghost" href="#who-we-are">من نحن</a>
      </div>
      <ul class="checks rv" style="--i:4">
        ${['الدفع بالجنيه أو الدولار', 'مكتب حقيقي في القاهرة', 'دعم فني 24/7'].map(check).join('')}
      </ul>
    </div>
    <div class="gstage rv" style="--i:2">
      <canvas id="globe" data-tex="${c.R}img/earth.jpg" role="img" aria-label="كرة أرضية تعرض مواقع 99CloudTech في مصر وألمانيا وفرنسا وفنلندا وهولندا وبولندا وأمريكا وكندا وسنغافورة، وكلها متصلة بمقرنا الرئيسي في القاهرة. مرّر المؤشر لرؤية صورة الأرض الحقيقية، واسحب لتدويرها."></canvas>
      <div class="float g1" data-depth="20"><span class="ic t-blue" aria-hidden="true">${ico('pin')}</span><span><b>+10 مواقع</b>نقاط اتصال ومراكز بيانات</span></div>
      <div class="float g2" data-depth="30"><span class="ic t-sun" aria-hidden="true">${ico('home')}</span><span><b>المقر في القاهرة</b>مكتب مدينة نصر</span></div>
      <div class="float g3" data-depth="14"><span class="ic t-mint" aria-hidden="true">${ico('globe')}</span><span><b>6 دول</b>سيرفرات حول العالم</span></div>
      <p class="hint"><span class="dot" aria-hidden="true"></span>مرّر المؤشر لترى الأرض الحقيقية · اسحب للتدوير</p>
    </div>
  </div>
</section>

<div class="stats">
  <div class="wrap">
    <ul>
      <li class="stat rv"><span class="ic t-blue" aria-hidden="true">${ico('clock')}</span><span><b>منذ 2016</b><span>نستضيف حول العالم</span></span></li>
      <li class="stat rv" style="--i:1"><span class="ic t-sun" aria-hidden="true">${ico('globe')}</span><span><b><span data-count="6">6</span> دول</b><span>مواقع السيرفرات</span></span></li>
      <li class="stat rv" style="--i:2"><span class="ic t-coral" aria-hidden="true">${ico('pin')}</span><span><b>+<span data-count="10">10</span></b><span>مواقع جغرافية</span></span></li>
      <li class="stat rv" style="--i:3"><span class="ic t-mint" aria-hidden="true">${ico('user')}</span><span><b><span data-count="4">4</span> قارات</b><span>نخدم عملاءنا فيها</span></span></li>
    </ul>
  </div>
</div>

<section class="sec" id="who-we-are" aria-labelledby="h-who">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">من نحن</span><h2 id="h-who">أكثر من مركز بيانات. <span class="hl">شريك استضافة.</span></h2></div>
      <div class="prose-sm">
        <p>99CloudTech مزوّد رائد لخدمات الاستضافة للشركات الناشئة والصغيرة والمتوسطة. تأسسنا في ولاية وايومنغ الأمريكية، ونفخر بتقديم باقات متنوعة تلبي احتياجات عملائنا لنكون وجهتهم الواحدة لكل ما يحتاجونه على الإنترنت.</p>
        <p>نخدم عملاء في 4 قارات: أمريكا الشمالية وأوروبا وآسيا وأفريقيا، مع تركيز خاص على السوق المصري. لدينا فرع فعلي (وليس افتراضيًا) وفريق عمل خاص بنا في مكتبنا بالقاهرة لمساعدة العملاء في أي طلب.</p>
        <p>ولأن لدينا وجودًا قانونيًا في مصر، نتعامل مع الموردين المحليين بالأسعار المحلية، وهي أقل بكثير من الأسعار الدولية. لهذا نستطيع تقديم سيرفرات عالية الجودة بأسعار مناسبة.</p>
      </div>
      <ul class="pillars">
        <li><span class="ic t-blue">${ico('trend')}</span><b>للشركات الناشئة والمتوسطة</b><span>باقات تنمو معك</span></li>
        <li><span class="ic t-sky">${ico('apps')}</span><b>وجهة واحدة</b><span>سيرفرات، سحابة، Colocation، اتصالات</span></li>
        <li><span class="ic t-violet">${ico('home')}</span><b>تركيز على مصر</b><span>فريق محلي وأسعار محلية</span></li>
      </ul>
    </div>
    <div class="collage rv" style="--i:1">
      <div class="frame c1" style="--ar:4/5"><img src="${c.R}img/site/un-office.jpg" alt="فريق 99CloudTech أثناء العمل" loading="lazy"></div>
      <div class="frame c2" style="--ar:1/1"><img src="${c.R}img/site/99cloudtech_servers-18.jpg" alt="سيرفرات 99CloudTech داخل الكابينة"></div>
      <div class="card c3"><span class="ic t-blue">${ico('pin')}</span><div><b>مقرنا الرئيسي</b><span>3 شارع مكرم عبيد، مدينة نصر، القاهرة، مصر.</span><span>الأحد – الجمعة <span class="ltr">9:00 AM – 9:00 PM</span> (بتوقيت القاهرة)</span></div></div>
    </div>
  </div>
</section>

<section class="sec features" id="what-we-do" aria-labelledby="h-what" style="padding-top:0">
  <div class="wrap">
    ${shead('ماذا نقدم', 'كل ما تحتاجه أعمالك <span class="hl">لتعمل على الإنترنت</span>', 'خدمات استضافة لأعمالك، في مصر وحول العالم.', 'h-what')}
    <div class="bento">
      ${SVC.map((s, i) => `<article class="feat bsvc${s.big ? ' big' : ''} rv" style="--i:${i % 3}">
        <div class="ic ${L.tint(i)}">${ico(s.ic)}</div>
        <h3>${s.k}</h3><p>${s.p}</p>
        <div class="blinks">${s.links.map(([t, h]) => `<a href="${c.L(h)}">${t} ${ico('arrow')}</a>`).join('')}</div>
        ${s.big ? `<ul class="bspec">${['رامات حتى 512 GB', 'منافذ 40 Gbps', 'إدارة عن بُعد IPMI', 'الدفع بالجنيه أو الدولار'].map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>` : ''}
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="sec" id="how-we-work" aria-labelledby="h-how" style="padding-top:0">
  <div class="wrap">
    ${shead('كيف نعمل', 'معك من التخطيط <span class="hl">حتى إعادة التدوير</span>', 'بمجموعة خدماتنا المتكاملة نرافق عملاءنا من مرحلة التخطيط، مرورًا بالتنفيذ والدعم والإيقاف، وحتى مرحلة إعادة التدوير.', 'h-how')}
    <ol class="journey">
      ${STEPS.map(([h, ic, p], i) => `<li class="rv" style="--i:${i}"><span class="jn">${ico(ic)}<i>${i + 1}</i></span><h3>${h}</h3><p>${p}</p></li>`).join('')}
    </ol>
  </div>
</section>

<section class="sec" id="why-us" aria-labelledby="h-why" style="padding-top:0">
  <div class="wrap">
    <div class="infra rv">
      <div class="cols">
        <div>
          <span class="eyebrow">لماذا نحن</span>
          <h2 id="h-why">خبرة وتقنية <span class="hl">وأسعار عادلة</span></h2>
          <p class="l">نحن أكثر من مجرد مركز بيانات؛ نحن مزوّد خدمات استضافة نتعامل مع الأفراد والشركات على حد سواء، لذلك نعرف ما يحتاجه كل عميل.</p>
          <div class="cap" style="margin-top:28px">
            <div><b class="ltr">99.99%</b><span>ضمان التشغيل</span></div>
            <div><b class="ltr"><span data-count="20000">20,000</span>+</b><span>معالج vCPU في مصر</span></div>
            <div><b class="ltr"><span data-count="10">10</span> Gbps</b><span>أعلى سرعة اتصال في مصر</span></div>
            <div><b class="ltr"><span data-count="40">40</span> Gbit</b><span>شبكة داخلية</span></div>
          </div>
        </div>
        <ul class="whylist">
          ${[['award', 'خبرة عميقة', 'نستضيف حول العالم ونقدم خدمة Colocation في مصر منذ 2016.'], ['layers', 'خدمات متنوعة', 'شريك واحد للتخطيط والتنفيذ والدعم وإعادة التدوير.'], ['cpu', 'أحدث التقنيات', 'نتعاون مع أفضل الشركات المصنّعة التي تمدّنا بأحدث تقنياتها ودعمها.'], ['tag', 'أفضل الأسعار', 'أسعار تنافسية بفضل المزج بين الأساليب التجارية والتقنية التي نتبعها.']].map(([ic, h, p]) => `<li><span class="ic">${ico(ic)}</span><div><b>${h}</b><span>${p}</span></div></li>`).join('')}
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="footprint" aria-labelledby="h-fp" style="padding-top:0">
  <div class="wrap">
    ${shead('أين نحن', 'نقاط اتصال ومراكز بيانات في أكثر من <span class="hl">10 مواقع جغرافية</span>', 'نقدم خدماتنا في مواقع جغرافية متعددة لتلبية كل احتياجاتك الحالية والمستقبلية.', 'h-fp')}
    <div class="regions">
      ${[['أوروبا', 'ألمانيا · فرنسا · فنلندا · هولندا · بولندا', '5 مواقع', 'globe'], ['أمريكا الشمالية', 'فيرجينيا · أوريغون · ميزوري · كيبك', '4 مواقع', 'pin'], ['الشرق الأوسط وشمال أفريقيا', 'القاهرة · القاهرة الجديدة · الجيزة · الشروق', '4 مواقع', 'home'], ['آسيا', 'سنغافورة', 'موقع واحد', 'cloud']].map(([r, l, n, ic], i) => `<a class="rgn rv" style="--i:${i}" href="${c.L('data-center-locations')}"><span class="ic ${L.tint(i)}">${ico(ic)}</span><b>${r}</b><span>${l}</span><em>${n}</em></a>`).join('')}
    </div>
    <p class="linkline rv"><a href="${c.L('data-center-specifications')}">مواصفات مراكز البيانات لدينا ${ico('arrow')}</a></p>
  </div>
</section>

<section class="sec features" id="trust" aria-labelledby="h-trust" style="padding-top:0">
  <div class="wrap">
    <div class="split" style="align-items:center">
      <figure class="quote card rv" style="margin:0">
        <p class="stars" aria-label="تقييم 5 من 5">★★★★★</p>
        <h3>عميل دائم منذ 4 سنوات</h3>
        <blockquote><p>أتعامل مع 99cloudtech منذ 4 سنوات، وأنا معجب بسرعتهم واستقرار خدماتهم وأسعارهم المعقولة. خدمة العملاء هي الأفضل، ولهذا أحبهم؛ فهم يقدمون ما يُسمى "الدعم العميق"، ويبحثون بعمق في أي مشكلة أو خطأ في نظام التشغيل أو البرامج المثبتة أيضًا. تجربة 5 نجوم بالكامل.</p></blockquote>
        <figcaption><cite>Owen Saunders</cite></figcaption>
      </figure>
      <div class="rv" style="--i:1">
        <div class="head lead-h"><span class="eyebrow">التقنية والشركاء</span><h2 id="h-trust">مبنية على علامات تجارية <span class="hl">تثق بها</span></h2><p>كبائن بسيرفرات HPE أصلية وسويتشات Arista، متصلة بشبكات Vodafone وOrange وEtisalat ونور وTE Data.</p></div>
        <ul class="pay-row" aria-label="وسائل الدفع"><li><img src="${c.R}img/visa.svg" alt="Visa"></li><li><img src="${c.R}img/mastercard.svg" alt="Mastercard"></li><li><img src="${c.R}img/paypal.svg" alt="PayPal"></li><li><img src="${c.R}img/Pay-mob.png" alt="Paymob"></li><li><img src="${c.R}img/kashier.png" alt="Kashier"></li></ul>
      </div>
    </div>
    <div class="marquee rv" aria-label="التقنيات والشركاء"><div class="mtrack">${[...PARTNERS, ...PARTNERS].map((p, i) => `<span${i >= PARTNERS.length ? ' aria-hidden="true"' : ''}>${p}</span>`).join('')}</div></div>
  </div>
</section>

${L.faq(require('./faqs').home.map(x => [x[2], x[3]]), 'الأسئلة الشائعة', 'أسئلة <span class="hl">شائعة</span>')}

<section class="sec" id="blog" aria-labelledby="h-blog" style="padding-top:0">
  <div class="wrap">
    ${shead('المدونة', 'أحدث المقالات <span class="hl">من مدونتنا</span>', 'أدلة عملية عن الاستضافة السحابية والسيرفرات من فريقنا في القاهرة.', 'h-blog')}
    <div class="posts">${require('./i18n').translate(posts.list.slice(0, 3).map((p, i) => posts.card(c, p, i)).join(''))}</div>
    <p class="linkline rv"><a href="${c.L('blog')}">كل المقالات ${ico('arrow')}</a></p>
  </div>
</section>

<section aria-label="تواصل معنا" style="padding:0 0 104px">
  <div class="wrap">
    <div class="cta rv">
      <div><h2>لنتحدث عن <span style="color:var(--blue)">مشروعك</span></h2><p>يقدم لك خبراؤنا كل المعلومات التي تبحث عنها، ويساعدونك على اختيار الباقة المثالية لاحتياجاتك.</p></div>
      <div class="btns"><a class="btn btn-primary" href="${c.L('contact-us')}">تواصل معنا ${arrowSvg}</a><a class="btn btn-ghost" href="https://wa.me/201097339949">واتساب <span class="ltr">+20 (109) 733-9949</span></a></div>
    </div>
  </div>
</section>`;
};

module.exports = [[home, body]];
