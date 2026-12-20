// Arabic for the VPS Global page (pages-b.js).
// Format: see the note at the top of i18n.js. Left side = English exactly as it appears on the page, right side = Arabic.
module.exports = {
  rx: [
    [/^(\d+) vCPU Dedicated$/, '$1 vCPU مخصص'], [/^(\d+) GB SSD Storage$/, 'تخزين SSD بسعة $1 GB'], [/^(\d+) TB Bandwidth$/, 'نقل بيانات $1 TB'],
    [/^(\d+) dedicated IPs?( included)?$/, (m, n, i) => (n === '1' ? 'عنوان IP مخصص واحد' : n + ' عناوين IP مخصصة') + (i ? ' مشمول' : '')],
    [/^(\d+) Max dedicated IPs$/, 'حتى $1 عناوين IP مخصصة']
  ],
  text: {
  'VPS Hosting Powerful SSD Virtual Servers | 99CloudTech': 'استضافة VPS | سيرفرات افتراضية قوية بأقراص SSD | 99CloudTech',
  "A Virtual Private Server (VPS) is a powerful and flexible hosting solution. Buy VPS hosting today to boost your online project's performance in 2023.": 'السيرفر الافتراضي الخاص (VPS) حل استضافة قوي ومرن. اشترِ استضافة VPS اليوم وارفع أداء مشروعك على الإنترنت.',
  'VPS/VDS Servers Global': 'سيرفرات VPS/VDS حول العالم', 'VPS servers in 4 continents': 'سيرفرات VPS في 4 قارات', 'VPS Enterprise servers': 'سيرفرات VPS للشركات',
  'Dedicated Resources': 'موارد مخصصة', 'in 4 continents': 'في 4 قارات',
  '99CloudTech is a full-service provider of hosting services in North America, Europe, Asia and Africa. We provide different hosting solutions. In addition to services of installation, maintenance, upgrades, and more.': '99CloudTech مزوّد متكامل لخدمات الاستضافة في أمريكا الشمالية وأوروبا وآسيا وأفريقيا. نقدم حلول استضافة متنوعة، إلى جانب خدمات التركيب والصيانة والترقية وأكثر.',
  'Pick the best plan to achieve': 'اختر أفضل باقة لتحقيق', 'your ambitious goals': 'أهدافك الطموحة', 'vCPU Dedicated': 'vCPU مخصص',
  'Get started with your own virtual server': 'ابدأ بسيرفرك الافتراضي الخاص', 'Top Features': 'أبرز المزايا', 'Only 1 dedicated IP': 'عنوان IP مخصص واحد فقط',
  'Control panel': 'لوحة تحكم', 'Recommended': 'موصى بها', 'More storage means more room to play': 'تخزين أكبر يعني مساحة أوسع للعمل', 'Best Value': 'أفضل قيمة',
  'No additional IPs available': 'لا تتوفر عناوين IP إضافية', 'Click here to check our Cloud Hosting Plans as well...': 'اضغط هنا لمشاهدة باقات الاستضافة السحابية أيضًا…',
  '24/7 vps hosting assistance': 'مساعدة على مدار الساعة لاستضافة VPS', 'VPS hosting': 'استضافة VPS',
  "It's a virtual server. Your ability to construct is": 'إنه سيرفر افتراضي، وقدرتك على البناء', 'Looking for Control?': 'تبحث عن التحكم؟',
  'With the tools and resources provided by our VPS hosting, you may create amazing websites.': 'بالأدوات والموارد التي توفرها استضافة VPS لدينا، يمكنك إنشاء مواقع مذهلة.',
  'Unlimited Bandwidth': 'سعة اتصال غير محدودة', 'Your VPS websites can receive as much traffic as they like, provided that it adheres to our Acceptable Use Policy.': 'يمكن لمواقعك على VPS استقبال أي حجم من الزيارات، طالما يلتزم بسياسة الاستخدام المقبول لدينا.',
  '24/7 VPS Support': 'دعم VPS على مدار الساعة', 'VPS servers?': 'سيرفرات VPS؟', 'What is VPS Hosting?': 'ما هي استضافة VPS؟',
  "A virtual private server, often known as VPS hosting, is a hosting environment for websites that enables you to allocate resources like RAM and CPU to your account. This is accomplished by virtualizing a dedicated server and allocating the server's resources among its users.": 'السيرفر الافتراضي الخاص (VPS) بيئة استضافة للمواقع تتيح لك تخصيص موارد مثل الذاكرة والمعالج لحسابك. يتم ذلك بتقسيم سيرفر مخصص افتراضيًا وتوزيع موارده على مستخدميه.',
  'What are VPS Hosting Benefits?': 'ما مزايا استضافة VPS؟',
  "The resources on a user's VPS web hosting account are assured. This implies that regardless of what other users on the server are doing, your account will always be allotted the fixed amount of RAM, CPU, and disc space you've chosen. This enhances the performance and stability of your website. Additionally, you do not share the operating system with any other users, which improves the security of the contents on your website.": 'الموارد في حساب استضافة VPS مضمونة؛ أي أن حسابك سيحصل دائمًا على الكمية الثابتة من الذاكرة والمعالج والمساحة التي اخترتها، بغض النظر عما يفعله المستخدمون الآخرون على السيرفر. وهذا يحسّن أداء موقعك واستقراره. كما أنك لا تشارك نظام التشغيل مع أي مستخدم آخر، ما يرفع مستوى أمان محتوى موقعك.',
  'What is the difference between Shared vs VPS Hosting?': 'ما الفرق بين الاستضافة المشتركة واستضافة VPS؟',
  'The resources on the server their websites are hosted on are shared by all users of shared hosting. With shared hosting, RAM and CPU are not guaranteed. In contrast to VPS packages, which allow users full root access to the server so they may issue commands and modify configuration settings for their hosting environment, shared hosting does not grant users full root access to the server.': 'في الاستضافة المشتركة، يتشارك كل المستخدمين موارد السيرفر الذي تُستضاف عليه مواقعهم، ولا تكون الذاكرة والمعالج مضمونة. وعلى عكس باقات VPS التي تمنحك صلاحيات Root كاملة لتنفيذ الأوامر وتعديل إعدادات بيئة الاستضافة، لا تمنحك الاستضافة المشتركة هذه الصلاحيات.',
  'How do I get started with VPS Hosting?': 'كيف أبدأ مع استضافة VPS؟',
  'With 99CloudTech has your VPS hosting provider, getting started with VPS hosting is simple. According to the resources your website requires, just select one of our Standard, Enhanced, or Ultimate VPS hosting packages, then proceed with the signup process. As soon as you create an account, your customer dashboard will make it simple to upgrade to greater resources.': 'البدء مع استضافة VPS من 99CloudTech سهل: حسب الموارد التي يحتاجها موقعك، اختر إحدى باقاتنا Standard أو Enhanced أو Ultimate، ثم أكمل التسجيل. وبمجرد إنشاء حسابك، تجعل لوحة تحكم العميل الترقية لموارد أكبر سهلة.',
  'VPS hosting dashboard': 'لوحة تحكم استضافة VPS', 'Data center': 'مركز البيانات'
}};
