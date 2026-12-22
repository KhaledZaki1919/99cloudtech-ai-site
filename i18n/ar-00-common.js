// How the Arabic pages work: the build takes each English page and swaps its text using these i18n files.
// Changed or added English text? Run the build, open i18n/todo.json, and add the missing lines to the file for that page.
// Files load in number order and later files win, so 4x files (AI pages) can override older ones.
// shared UI, units and names that stay in English
module.exports = {
  keep: [
    /^(99CloudTech|99cloudtech\.com|English|Visa|Mastercard|PayPal|Paymob|Kashier|LinkedIn|Facebook|Twitter|Linux|Windows|cPanel|Plesk|VMware|Proxmox|OpenStack|HPE|Dell|Arista|IPMI|RAID1?|SSD|NVMe|HDD|DDR\d|SIP Trunk \(VoIP\)|Intel Xeon.*|AMD.*|Ampere.*)$/,
    /^Windows Server .*$/, /^Xeon .*$/, /^[\d\s\-]*(Mbps|Gbps)( - [\d ]+(Mbps|Gbps))*$/, /^(CentOS|Debian|Ubuntu|Rocky Linux|AlmaLinux|Fedora|openSUSE|Arch Linux|FreeBSD) .*$/,
    /^(Plesk|SQL Server) .*(Edition|domains|Panel|Anti-Virus|included|Admin)( \d{4})?$/,
    /^[\d\s.,x×+\-–\/*()$€%:]*(GB|TB|MB|Gbps|Mbps|Gbit|vCPU|vCPUs|Cores?|threads|GHz|IPv4|IPv6|U|DDR\d|SSD|NVMe|HDD|SATA|SAS|ECC)[\d\s.,x×+\-–\/*()]*$/i,
    /^[A-Z0-9][A-Z0-9 .\-_\/+]*$/,              // codes like DS0162 OX, CX22, EGY S256
    /^\S+@\S+\.\S+$/, /^https?:\/\//, /^support \[AT\] 99cloudtech\.com$/
  ],
  rx: [
    [/^\$ ?([\d.,]+) ?\/ ?Month\*?$/i, '$$$1 / شهريًا'],
    [/^\/ ?Month(\*?)$/i, '/ شهريًا$1'],
    [/^\/ ?mo$/i, '/ شهريًا'],
    [/^([\d.,]+) ?\/ ?Month$/i, '$1 / شهريًا'],
    [/^\+ ?\$(\d+) to \$(\d+) per IP$/, '+ من $$$1 إلى $$$2 لكل IP'],
    [/^Showing all (\d+) (\w+)$/, 'عرض الكل ($1)'],
    [/^Call \+20 \(109\) 733-9949$/, 'اتصل ‎+20 (109) 733-9949‎']
  ],
  text: {
    'Leave this empty': 'اترك هذا الحقل فارغًا', 'Egypt': 'مصر', 'Global': 'عالمي', 'Popular': 'الأكثر طلبًا', 'Pricing': 'الأسعار', 'Contact us': 'تواصل معنا', 'Contact Us': 'تواصل معنا',
    'Currency': 'العملة', 'Reset filters': 'إعادة ضبط الفلاتر', 'Filter plans': 'تصفية الباقات', 'servers': 'السيرفرات', 'plans': 'الباقات',
    'Support': 'الدعم', 'Get started': 'ابدأ الآن', 'Choose a plan': 'اختر باقة', 'Back to Top': 'العودة للأعلى', 'Buy Now': 'اشترِ الآن', 'Order now': 'اطلب الآن',
    'Configure': 'اختر المواصفات', 'All': 'الكل', 'Included': 'مشمول', 'Option': 'إضافة اختيارية', 'Yes': 'نعم', 'No': 'لا',
    'Internet connectivity cost is included': 'تكلفة الاتصال بالإنترنت مشمولة',
    /* technical-features block */
    'Technical features': 'المواصفات التقنية', 'Software': 'البرمجيات', 'Plesk &amp; databases': 'Plesk وقواعد البيانات', 'Monitoring &amp; backup': 'المراقبة والنسخ الاحتياطي',
    'Network': 'الشبكة', 'Data centers': 'مراكز البيانات', 'Service &amp; guarantees': 'الخدمة والضمانات', 'Remote Desktop Service': 'خدمة سطح المكتب البعيد',
    'Plesk Control Panel': 'لوحة تحكم Plesk', 'Databases': 'قواعد البيانات', 'Monitoring': 'المراقبة', 'Uptime': 'وقت التشغيل',
    'Server Alerts history': 'سجل تنبيهات السيرفر', 'Server supervision': 'الإشراف على السيرفر', 'Datacenter and network 24/7': 'مركز البيانات والشبكة على مدار الساعة',
    'Backup': 'النسخ الاحتياطي', 'Server backup': 'النسخ الاحتياطي للسيرفر', 'Back-up of your server': 'نسخة احتياطية من سيرفرك',
    'IP addresses': 'عناوين IP', 'Add up to 32 additional IPs to your server': 'أضف حتى 32 عنوان IP إضافيًا لسيرفرك',
    'Bandwidth': 'سعة الاتصال', 'Bandwidth of 100Mbs Full Duplex guarantees,': 'سعة 100Mbs Full Duplex مضمونة،', 'contact us for dedicated offers': 'تواصل معنا للحصول على عروض مخصصة',
    'Network redundant multi-operator.': 'شبكة احتياطية متعددة المشغلين.', 'Warranty': 'الضمان', '99.99 % uptime guarantee': 'ضمان تشغيل بنسبة 99.99%',
    'Traffic statistics': 'إحصائيات حركة البيانات', 'Statistics of the inbound and outbound traffic': 'إحصائيات حركة البيانات الواردة والصادرة',
    'Unlimited traffic': 'حركة بيانات غير محدودة', 'The amount of data entering or out of your server is not limited': 'لا يوجد حد لكمية البيانات الداخلة إلى سيرفرك أو الخارجة منه',
    'Datacenter': 'مركز البيانات', 'Last generation infrastructure in all': 'بنية تحتية من أحدث جيل في جميع', 'our locations': 'مواقعنا',
    'Complete redundancy': 'احتياطية كاملة', 'Complete electrical circuit redundancy': 'احتياطية كاملة لدوائر الكهرباء', 'Building eco-friendly': 'مبانٍ صديقة للبيئة',
    'Power consumption divided by 3': 'استهلاك الطاقة أقل بثلاث مرات', 'Renewable energy': 'طاقة متجددة',
    'Power 100 % of clean and renewable sources in most of our locations.': 'طاقة نظيفة ومتجددة بنسبة 100% في معظم مواقعنا.',
    'Engineers': 'المهندسون', 'Presence on site 24/7': 'متواجدون في الموقع على مدار الساعة', 'Service levels': 'مستويات الخدمة', 'Freedom': 'الحرية',
    'The benefits of standard contract including our technical support available by email, chat and phone.': 'مزايا العقد القياسي، بما فيها الدعم الفني عبر البريد الإلكتروني والمحادثة والهاتف.',
    'Superior level of service': 'مستوى خدمة متميز', 'For partial or complete support of your dedicated server please': 'للحصول على دعم جزئي أو كامل لسيرفرك المخصص، يرجى',
    'contact us': 'التواصل معنا', 'Guarantees': 'الضمانات', 'Equipment warrantees': 'ضمان الأجهزة', 'Guaranteed for contract: free maintenance and replacement': 'مضمونة طوال مدة العقد: صيانة واستبدال مجانًا',
    'Support guarantees': 'ضمانات الدعم', 'Guaranteed response time': 'زمن استجابة مضمون', '1 hour by phone': 'ساعة واحدة عبر الهاتف', '1 hour': 'ساعة واحدة',
    'Warranty crew 24/7': 'فريق الضمان على مدار الساعة', 'Technical assistance': 'المساعدة التقنية', 'Email or phone': 'البريد الإلكتروني أو الهاتف',
    'Ad hoc outsourcing': 'تعهيد حسب الحاجة', 'Learn more with sales teams:': 'اعرف المزيد من فريق المبيعات:',
    'Multiple IPs can be added to each server. The cost per additional IP is $5/month.': 'يمكن إضافة عناوين IP متعددة لكل سيرفر، وتكلفة العنوان الإضافي $5 شهريًا.',
    /* support band, contact block, form */
    'International calling fees may apply': 'قد تُطبَّق رسوم المكالمات الدولية', 'Chat Now': 'تحدث معنا الآن',
    'Privacy Policy': 'سياسة الخصوصية', 'Cookie settings': 'إعدادات الكوكيز',
    'Mobile &amp; WhatsApp': 'موبايل وواتساب', 'Landline': 'الخط الأرضي', 'Email': 'البريد الإلكتروني', 'Submit a ticket': 'فتح تذكرة دعم', 'Client area': 'منطقة العملاء',
    'Send us a message': 'أرسل لنا رسالة', 'First Name': 'الاسم الأول', 'Last Name': 'اسم العائلة', 'Email address': 'البريد الإلكتروني', 'Phone Number': 'رقم الهاتف',
    'Country/State': 'الدولة / المحافظة', 'Description': 'التفاصيل', 'Interested in': 'مهتم بـ', 'Your Name': 'الاسم', 'Your email': 'البريد الإلكتروني', 'Service Type': 'نوع الخدمة', 'Message': 'الرسالة',
    'By submitting your information you provide written consent to 99CloudTech and its family of brands contacting you.': 'بإرسال بياناتك فإنك توافق كتابيًا على أن تتواصل معك 99CloudTech والعلامات التابعة لها.',
    'Submit': 'إرسال', 'Send': 'إرسال', 'Questions we hear': 'أسئلة نسمعها', 'most': 'كثيرًا', 'Frequently asked questions': 'الأسئلة الشائعة',
    'please visit this link': 'تفضل بزيارة هذا الرابط', 'give us a call': 'الاتصال بنا', 'send a message': 'إرسال رسالة', 'or chat.': 'أو المحادثة معنا.',
    '99Cloudtech dedicated servers': 'سيرفرات 99CloudTech المخصصة', '99cloudtech servers in a rack': 'سيرفرات 99CloudTech داخل الكابينة'
  }
};
