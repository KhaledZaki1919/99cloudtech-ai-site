/* English for the dashboard.
   The dashboard is written in Arabic (index.html, admin.js, and a few server messages). With English on, this file
   swaps each Arabic text for its English below as the page draws it (text, placeholder, title, aria-label), and keeps
   the Arabic so switching back puts it back. Loaded in <head>, before the page, so nothing shows in Arabic first.
   - A new Arabic text in the dashboard: add it to EN (exact text, without the spaces around it), or to PAT if it
     has a number or a name inside. Whatever is missing just stays Arabic.
   - Never translated: the article editor (.tox), what is typed in text boxes, and anything inside translate="no".
   The choice is saved in localStorage 'adminLang' (ar | en). */
(() => {
'use strict';
const KEY = 'adminLang';
let lang = 'ar';
try { if (localStorage.getItem(KEY) === 'en') lang = 'en'; } catch (e) {}

const EN = {
  /* page, login, header */
  'لوحة المدونة | 99CloudTech': 'Blog dashboard | 99CloudTech', 'تخطَّ إلى المحتوى': 'Skip to content', 'لوحة المدونة': 'Blog dashboard',
  'سجّل الدخول لإدارة مقالات الموقع.': "Sign in to manage the site's posts.", 'كود الإعداد': 'Setup code', 'اسم المستخدم': 'User name',
  'كلمة المرور': 'Password', 'اكتب كلمة المرور تاني': 'Enter the password again', 'دخول': 'Sign in', 'المدونة': 'Blog',
  'أقسام اللوحة': 'Dashboard sections', 'المقالات': 'Posts', 'الرسائل': 'Messages', 'مفاتيح الـ API': 'API keys', 'المستخدمين': 'Users',
  'الإعدادات': 'Settings', 'الوضع الداكن': 'Dark mode', 'عرض الموقع': 'View site', 'خروج': 'Sign out', 'إلغاء': 'Cancel', 'تم': 'Done',
  'أول مرة: اعمل حساب الأدمن': 'First time: create the admin account',
  'اكتب كود الإعداد (موجود في ملف admin-setup-code.txt)، واختار اسم مستخدم، وكلمة مرور جديدة: 12 حرف على الأقل.': 'Enter the setup code (it is in the file admin-setup-code.txt), then choose a user name and a new password of at least 12 characters.',
  'حفظ ودخول': 'Save and sign in', 'أدمن': 'Admin', 'محرر': 'Editor', 'اكتب كود الإعداد.': 'Enter the setup code.', 'اكتب كلمة المرور.': 'Enter your password.',
  'كلمتين المرور مش زي بعض.': "The two passwords don't match.", 'رسالة جديدة': 'New message',
  'سجّل الدخول بمفتاح GitHub عشان تكتب وتنشر مقالات الموقع.': "Sign in with a GitHub token to write and publish the site's posts.", 'اكتب مفتاح GitHub.': 'Enter your GitHub token.',
  /* connection, errors */
  'تعذّر الاتصال بالسيرفر. تأكد من الإنترنت وحاول مرة أخرى.': 'Could not reach the server. Check your internet connection and try again.',
  'اختار كلمة مرور الأول.': 'Choose a password first.', 'انتهت الجلسة، سجّل الدخول مرة أخرى.': 'Your session has ended. Please sign in again.',
  'في تعديلات مش محفوظة': 'You have unsaved changes', 'لو خرجت دلوقتي التعديلات دي هتضيع.': 'If you leave now, these changes will be lost.',
  'اخرج بدون حفظ': 'Leave without saving', 'جارٍ التحميل': 'Loading', 'جارٍ التحميل…': 'Loading…', 'حصلت مشكلة': 'Something went wrong', 'إعادة المحاولة': 'Try again',
  /* posts */
  '(بدون عنوان)': '(untitled)', 'مفيش نسخة عربي لسه': 'No Arabic version yet', 'منشور': 'Published', 'مسودة': 'Draft', 'تعديل': 'Edit',
  'مفيش مسودات': 'No drafts', 'مفيش مقالات منشورة من اللوحة لسه': 'No posts published from the dashboard yet', 'لسه مفيش مقالات': 'No posts yet',
  'اكتب مقال جديد من هنا، أو ابعته عن طريق الـ API.': 'Write a new post here, or send one through the API.', 'مقال جديد': 'New post', '+ مقال جديد': '+ New post',
  'المسودات مش بتظهر في الموقع غير لما تدوس "نشر".': 'Drafts don\'t appear on the site until you press "Publish".', 'تصفية': 'Filter',
  'من الموقع الأصلي': 'From the original site', 'من اللوحة': 'From the dashboard',
  /* editor */
  /* Pages (legal pages editor) */
  /* Pages → Sitemap */
  'فيها تعديلات من اللوحة': 'Changed in the dashboard', 'زي ما الموقع بيعملها': 'As the site makes it', 'عرض الخريطة ↗': 'View the sitemap ↗',
  'إضافة رابط': 'Add an address', 'لصفحة على الموقع مش موجودة في الخريطة. المقالات الجديدة بتتضاف لوحدها، مش محتاج تضيفها.': "For a page of the site that isn't in the sitemap. New posts are added by themselves, no need to add them.",
  'الرابط': 'Address', 'آخر تعديل': 'Last changed', 'الأولوية': 'Priority', 'إضافة': 'Add', 'في الخريطة': 'In the sitemap', 'إجراء': 'Action',
  'شيل العلامة عشان الرابط يطلع من الخريطة. الأولوية من 1.0 (الأهم) لـ 0.1.': 'Untick an address to take it out of the sitemap. Priority goes from 1.0 (most important) to 0.1.',
  'مضاف': 'Added', 'متشال': 'Taken out', 'متعدّل': 'Changed', 'زي الموقع': 'Reset', 'اكتب الرابط.': 'Write the address.',
  'الرابط لازم يكون صفحة على الموقع ويبدأ بـ / (زي /some-page/).': 'The address must be a page of the site and start with / (like /some-page/).',
  'الرابط ده موجود في الخريطة.': 'This address is already in the sitemap.', 'اتضاف تحت. اضغط "حفظ ونشر" عشان يتنشر.': 'Added below. Press "Save and publish" to publish it.',
  'اتحفظت الخريطة واتنشرت ✓': 'Sitemap saved and published ✓',
  'الصفحات': 'Pages', '→ الصفحات': '← Pages', 'متعدّلة من اللوحة': 'Edited in the dashboard', 'النص الأصلي': 'Original text',
  'صفحات الموقع الثابتة اللي تقدر تعدّل نصها من هنا. التعديل بيتنشر على الموقع أول ما تحفظ، وبيفضل زي ما هو بعد أي تحديث للموقع.': 'The site\'s fixed pages whose text you can edit here. A change goes live on the site as soon as you save, and stays after any update of the site.',
  'النص الأصلي، لسه ما اتعدلش': 'Original text, not edited yet', 'فتح الصفحة ↗': 'Open the page ↗', 'رجّع النص الأصلي': 'Back to the original text', 'حفظ ونشر': 'Save and publish',
  'كل "عنوان رئيسي" بيظهر في قائمة الأقسام اللي جنب الصفحة. الحفظ بينشر التعديل على الموقع على طول.': 'Every "Heading" shows in the list of sections beside the page. Saving publishes the change on the site right away.',
  'اتحفظ واتنشر على الموقع ✓': 'Saved and published on the site ✓', 'رجع النص الأصلي على الموقع.': 'The original text is back on the site.',
  'ترجّع النص الأصلي؟': 'Back to the original text?', 'رجّع الأصلي': 'Restore the original',
  'كل التعديلات اللي اتعملت على الصفحة دي من اللوحة هتتشال، والصفحة هترجع بالنص اللي كانت عليه في النسخة المرفوعة من الموقع.': 'Every change made to this page in the dashboard will be removed, and the page goes back to the text it had in the uploaded version of the site.',
  'المحرر ما اتحملش، فبيظهر كود HTML الصفحة. تقدر تعدّل فيه وتحفظ عادي.': "The editor didn't load, so the page's HTML is shown. You can still edit it and save.",
  'الصفحة دي مش موجودة.': "This page doesn't exist.", 'الصفحة فاضية: اكتب النص الأول.': 'The page is empty: write the text first.',
  'اتحفظ، بس مقدرناش نحدّث صفحة الموقع.': "Saved, but we couldn't update the page on the site.", 'مقدرناش نحدّث صفحة الموقع.': "We couldn't update the page on the site.",
  'النص الأصلي مش موجود في النسخة المرفوعة.': "The original text isn't in the uploaded version of the site.",
  '→ المقالات': '← Posts', 'مقال جديد — مش محفوظ': 'New post, not saved yet', 'بيعرض التعديلات الحالية من غير حفظ ولا نشر': 'Shows your current changes without saving or publishing',
  'معاينة EN': 'Preview EN', 'معاينة عربي': 'Preview AR', 'حفظ': 'Save', 'تحديث المنشور': 'Update published post', 'نشر': 'Publish',
  'المحتوى': 'Content', 'لغة المقال': 'Post language', 'العربية': 'Arabic', 'العنوان': 'Title', 'العنوان (إجباري)': 'Title (required)',
  'عنوان الصفحة في جوجل (اختياري)': 'Page title in Google (optional)', 'لو سبته فاضي بيبقى: العنوان | 99CloudTech': 'If left empty: Title | 99CloudTech',
  'العنوان | 99CloudTech': 'Title | 99CloudTech', 'وصف قصير لجوجل': 'Short description for Google', 'نص المقال': 'Post text',
  'صورة الغلاف': 'Cover image', 'رفع صورة الغلاف': 'Upload the cover image', 'JPG / PNG / WEBP حتى 8MB': 'JPG / PNG / WEBP up to 8MB', 'اسحب صورة هنا': 'Drag an image here', 'أو اضغط للاختيار': 'or click to choose one',
  'تغيير': 'Change', 'اختيار صورة': 'Choose image', 'إزالة': 'Remove', 'اعرض الصورة في أول المقال': 'Show the image at the top of the post',
  'لو مش متعلّمة، الصورة بتظهر في كروت المقالات بس.': 'If unticked, the image shows only on the post cards.', 'وصف الصورة (EN)': 'Image description (EN)',
  'وصف الصورة (عربي)': 'Image description (Arabic)', 'رابط المقال': 'Post link', 'الـ slug': 'Slug', 'الرابط ثابت بعد الإنشاء.': "The link can't change once the post is created.",
  'بيتعمل تلقائيًا من العنوان الإنجليزي. حروف إنجليزي صغيرة وأرقام وشرطات.': 'Made from the English title. Lowercase English letters, numbers and dashes.',
  'فتح المقال في الموقع ↗': 'Open the post on the site ↗', 'النسخة العربية ↗': 'Arabic version ↗', 'معلومات': 'Details',
  'إلغاء النشر': 'Unpublish', 'حذف المقال': 'Delete post', 'جارٍ رفع الصورة…': 'Uploading the image…', 'اترفعت الصورة. اكتب وصفها تحت.': 'Image uploaded. Write its description below.',
  'المحرر ما اتحملش، فبيظهر كود HTML المقال. تقدر تعدّل فيه وتحفظ عادي.': "The editor didn't load, so the post's HTML is shown. You can still edit it and save.",
  'اترفعت صورة الغلاف.': 'Cover image uploaded.', 'اكتب العنوان الإنجليزي الأول.': 'Write the English title first.', 'اتحفظ واتحدّث في الموقع.': 'Saved and updated on the site.',
  'اتحفظت المسودة.': 'Draft saved.', 'اكتب العنوان الإنجليزي الأول عشان تقدر تعاين.': 'Write the English title first to preview.',
  'مفيش نسخة عربي لسه، فالمعاينة هتعرض النص الإنجليزي.': 'There is no Arabic version yet, so the preview shows the English text.',
  'المتصفح منع فتح تاب جديد. اسمح بالـ popups للوحة وجرّب تاني.': 'The browser blocked the new tab. Allow pop-ups for the dashboard and try again.',
  'نشر المقال؟': 'Publish the post?', 'انشر': 'Publish',
  'المقال هيظهر في المدونة الإنجليزي. مفيش نسخة عربي، فمش هيظهر في المدونة العربي لحد ما تضيفها.': "The post will appear on the English blog. It has no Arabic version, so it won't appear on the Arabic blog until you add one.",
  'المقال هيظهر في المدونة الإنجليزي والعربي وفي الصفحة الرئيسية.': 'The post will appear on the English and Arabic blogs and on the home page.',
  'اتنشر ✓ هيظهر في الموقع خلال دقيقة أو اتنين.': 'Published ✓ It will show on the site in a minute or two.', 'اتنشر في الموقع ✓': 'Published on the site ✓',
  'إلغاء النشر؟': 'Unpublish the post?', 'المقال هيختفي من الموقع ويرجع مسودة. تقدر تنشره تاني في أي وقت.': 'The post will disappear from the site and go back to draft. You can publish it again at any time.',
  'رجع مسودة واختفى من الموقع.': 'Back to draft and removed from the site.', 'حذف المقال نهائيًا؟': 'Delete the post permanently?',
  'المقال هيتمسح من اللوحة ومن الموقع ومش هينفع يرجع. الصور المرفوعة بتفضل محفوظة.': "The post will be removed from the dashboard and the site, and can't be brought back. Uploaded images are kept.",
  'احذف نهائيًا': 'Delete permanently', 'اتحذف المقال.': 'Post deleted.',
  /* messages */
  'زائر بدون اسم': 'Visitor (no name)', 'دلوقتي': 'just now', 'الدولة:': 'Country/State:', 'مهتم بـ:': 'Interested in:', 'الخدمة:': 'Service:',
  'اللي الزوار بعتوه من فورمات الموقع.': "What visitors sent through the site's forms.", 'تصفية الرسائل': 'Filter messages', 'مفتوحة': 'Open', 'تمت': 'Done',
  'الكل': 'All', 'سبام': 'Spam', 'قائمة الرسائل': 'Message list', 'مفيش رسايل مفتوحة 🎉': 'No open messages 🎉', 'مفيش رسايل خلصانة': 'No finished messages',
  'مفيش سبام': 'No spam', 'لسه مفيش رسايل': 'No messages yet', 'أي حد يبعت فورم من الموقع هيظهر هنا.': 'Anyone who sends a form on the site will show up here.',
  'اختار رسالة عشان تشوفها': 'Choose a message to read it', 'كل الرسائل': 'All messages', 'فيها لينكات كتير': 'too many links', 'فيها كود': 'contains code',
  'فيها كلام سبام': 'spam words', 'مكتوبة بلغة غريبة': 'unusual script', 'مشبوهة': 'suspicious', 'إيميل': 'Email', 'واتساب': 'WhatsApp', 'اتصال': 'Call',
  'مكتبش رسالة.': 'No message written.', 'ملاحظة ليك (العميل مش بيشوفها)': "Your note (the customer doesn't see it)",
  'مثلًا: كلمته وبعتله عرض سعر': 'e.g. Called them and sent a quote', 'مش سبام': 'Not spam', 'رجّعها مفتوحة': 'Reopen', 'تمت ✓': 'Done ✓', 'حذف': 'Delete',
  'اتحفظت ✓': 'Saved ✓', 'اتعلّمت إنها خلصت.': 'Marked as done.', 'رجعت مفتوحة.': 'Reopened.', 'اتنقلت للسبام.': 'Moved to spam.', 'رجعت للرسايل.': 'Back in messages.',
  'حذف الرسالة نهائيًا؟': 'Delete the message permanently?', 'الرسالة هتتمسح ومش هينفع ترجع.': "The message will be deleted and can't be brought back.",
  'احذف': 'Delete', 'اتحذفت الرسالة.': 'Message deleted.',
  /* API keys */
  'كل برنامج بيستخدم الـ API ياخد مفتاح خاص بيه. لو مفتاح اتسرب، الغيه من هنا وهو هيقف فورًا.': 'Each program that uses the API gets its own key. If a key leaks, revoke it here and it stops working at once.',
  'مفتاح جديد': 'New key', 'اسم المفتاح': 'Key name', 'مثال: تطبيق الموبايل': 'e.g. Mobile app', 'الاسم ده بيظهر جنب المقالات اللي بتتبعت بالمفتاح ده.': 'This name shows next to the posts sent with this key.',
  'إنشاء مفتاح': 'Create key', 'عنوان الـ API': 'API address', 'تعريف الـ API (OpenAPI)': 'API definition (OpenAPI)', 'نسخ': 'Copy', 'المفاتيح الحالية': 'Current keys',
  'مفيش مفاتيح لسه.': 'No keys yet.', 'انسخ المفتاح دلوقتي، مش هيظهر تاني.': "Copy the key now. It won't be shown again.", 'المفتاح الجديد': 'The new key',
  'إلغاء المفتاح؟': 'Revoke the key?', 'إلغاء المفتاح': 'Revoke key', 'اتلغى المفتاح.': 'Key revoked.', 'اتنسخ.': 'Copied.',
  'مقدرتش أنسخ. حدّد النص وانسخه بإيدك.': "Couldn't copy. Select the text and copy it yourself.", 'لسه': 'never',
  /* settings */
  'حسابك:': 'Your account:', 'مفاتيح reCAPTCHA': 'reCAPTCHA keys', 'مربع "I\'m not a robot" في نماذج الموقع. المفاتيح من': 'The "I\'m not a robot" box on the site\'s forms. Get the keys from',
  'صفحة reCAPTCHA في جوجل': "Google's reCAPTCHA page", '(النوع v2 Checkbox).': '(type v2 Checkbox).', 'مفتاح الموقع (Site key)': 'Site key',
  'سيبه فاضي لو مش عايز تغيّره. بيظهر في صفحات الموقع، فمش سرّي.': "Leave it empty to keep it. It is shown in the site's pages, so it isn't secret.",
  'المفتاح السري (Secret key)': 'Secret key', 'سيبه فاضي لو مش عايز تغيّره. بيتحفظ على السيرفر بس، ومش بيظهر تاني هنا.': "Leave it empty to keep it. It is kept on the server only and isn't shown here again.",
  'علّم على المربع ده عشان نتأكد مع جوجل إن المفتاح السري صح قبل ما يتحفظ. لو المربع قال إن المفتاح غلط، يبقى مفتاح الموقع نفسه غلط.': 'Tick this box so Google can confirm the secret key before it is saved. If the box says the key is wrong, the site key itself is wrong.',
  'كلمة مرور اللوحة (للتأكيد)': 'Your dashboard password (to confirm)', 'حفظ المفاتيح': 'Save keys', 'مفتاح الموقع الحالي:': 'Current site key:', '(الافتراضي)': '(default)',
  '· المفتاح السري:': '· Secret key:', 'مش محفوظ، فالتأكد بيحصل في المتصفح بس': 'not saved, so the check happens in the browser only',
  'اكتب مفتاح واحد على الأقل.': 'Enter at least one key.', 'اكتب كلمة مرور اللوحة للتأكيد.': 'Enter your dashboard password to confirm.',
  'علّم على مربع "I\'m not a robot" الأول عشان نتأكد من المفتاح.': 'Tick the "I\'m not a robot" box first so the key can be checked.',
  'اتحفظ واتحدّث الموقع بالمفتاح الجديد.': 'Saved. The site now uses the new key.', 'اتحفظ المفتاح السري.': 'Secret key saved.',
  'إيميلات الفورم': 'Form e-mails', 'كل رسالة من فورمات الموقع بتتبعت على الإيميل ده، وبتتحفظ كمان هنا في "الرسائل".': 'Every message from the site\'s forms is sent to this address, and is also kept here in "Messages".',
  'الرسايل تتبعت على': 'Send messages to', 'المرسِل': 'Sender', 'لازم يكون إيميل على الدومين نفسه، وإلا ممكن الرسايل توصل سبام.': "It must be an address on the site's own domain, or messages may land in spam.",
  'ابعت رسالة تجربة': 'Send a test message', 'اتحفظت الإيميلات.': 'E-mails saved.', 'تغيير كلمة المرور': 'Change password', 'كلمة المرور الحالية': 'Current password',
  'كلمة المرور الجديدة': 'New password', '12 حرف على الأقل، ويُفضّل جملة طويلة.': 'At least 12 characters. A long sentence is best.', 'اتغيرت كلمة المرور.': 'Password changed.',
  /* contact details */
  'بيانات التواصل في الموقع': 'Contact details on the site', 'موبايل وواتساب': 'Mobile and WhatsApp', 'الخط الأرضي': 'Landline', 'الخط الأرضي (الشريط اللي فوق)': 'Landline (top bar)',
  'إيميل الدعم': 'Support e-mail', 'إيميل المبيعات': 'Sales e-mail',
  'في الشريط اللي فوق، والفوتر، وكروت التواصل، وزراير "اتصل" وواتساب.': 'In the top bar, the footer, the contact cards, and the "Call" and WhatsApp buttons.',
  'في الفوتر وكروت التواصل.': 'In the footer and the contact cards.', 'لينك "الخط الأرضي" في الشريط اللي فوق، وصفحة مراكز البيانات.': 'The "Land Line" link in the top bar, and the data centers page.',
  'في الفوتر وكروت التواصل والبيانات اللي جوجل بيقراها.': 'In the footer, the contact cards, and the data Google reads.', 'زرار "ابعتلنا إيميل" في صفحة الهاردوير.': 'The "Email us" button on the hardware page.',
  'الأرقام بالكود الدولي زي ما هتظهر للزوار، مثلاً': 'Write numbers with the country code, as visitors will see them, e.g.',
  '. لينكات الاتصال وواتساب بتتعمل منها لوحدها.': '. The call and WhatsApp links are made from them automatically.',
  'كلمة المرور بتاعتك (للتأكيد)': 'Your password (to confirm)', 'حفظ وتحديث الموقع': 'Save and update the site', 'اكتب كلمة المرور بتاعتك للتأكيد.': 'Enter your password to confirm.',
  'تغيير بيانات التواصل؟': 'Change the contact details?', 'الأرقام والإيميلات هتتغير في كل صفحات الموقع دلوقتي.': 'The numbers and e-mails will change on every page of the site now.',
  'غيّر': 'Change', 'اتحفظت. مفيش حاجة اتغيرت في الصفحات.': 'Saved. Nothing changed in the pages.',
  /* users */
  'الأدمن بيعمل كل حاجة. المحرر بيكتب وينشر المقالات بس (مش بيشوف الرسائل ولا المفاتيح ولا الإعدادات).': "Admins can do everything. Editors write and publish posts only (they don't see messages, keys or settings).",
  'المستخدمين الحاليين': 'Current users', '(إنت)': '(you)', 'مستخدم جديد': 'New user', 'حروف إنجليزي صغيرة وأرقام و . _ - (من غير مسافات).': 'Lowercase English letters, numbers and . _ - (no spaces).',
  'الصلاحية': 'Role', '12 حرف على الأقل. ابعتها للشخص بطريقة آمنة، ويقدر يغيّرها من الإعدادات.': 'At least 12 characters. Send it to them safely; they can change it in Settings.',
  'إضافة': 'Add', 'مينفعش تغيّر صلاحيتك إنت.': "You can't change your own role.", 'كلمة مرور جديدة (اختياري)': 'New password (optional)',
  'سيبها فاضية لو مش عايز تغيّرها. لو اتغيرت، الشخص ده بيخرج من اللوحة.': 'Leave it empty to keep it. If it changes, this user is signed out.',
  'حذف المستخدم': 'Delete user', 'اتحفظ.': 'Saved.', 'حذف المستخدم؟': 'Delete the user?',
  /* messages the live server (PHP) sends in Arabic */
  'مقدرناش نحفظ على السيرفر (صلاحيات الكتابة).': "Couldn't save on the server (write permissions).",
  'اسم المستخدم: 3 لـ 32 حرف إنجليزي صغير أو أرقام أو . _ - (من غير مسافات).': 'User name: 3 to 32 lowercase English letters, numbers or . _ - (no spaces).',
  'اكتب إيميل صحيح في الخانتين.': 'Enter a valid e-mail in both boxes.', 'بعتنا رسايل تجربة كتير. استنى ساعة.': 'Too many test messages. Wait an hour.',
  'السيرفر رفض يبعت الرسالة. اتأكد من إعدادات الإيميل على الاستضافة.': "The server refused to send the message. Check the hosting's e-mail settings.",
  'اسم المستخدم ده موجود فعلاً.': 'This user name already exists.', 'اختار الصلاحية.': 'Choose a role.', 'وصلت لأقصى عدد مستخدمين (50).': 'The most users allowed (50) has been reached.',
  'المستخدم مش موجود.': 'User not found.', 'مينفعش تغيّر صلاحيتك إنت. خلّي أدمن تاني يغيّرها.': "You can't change your own role. Ask another admin.",
  'لازم يفضل أدمن واحد على الأقل.': 'There must be at least one admin.', 'مينفعش تمسح نفسك.': "You can't delete yourself.",
  'الموبايل': 'Mobile', 'الخط الأرضي (فوق)': 'Landline (top bar)',
  /* the GitHub Pages copy of the dashboard */
  'تعذّر الاتصال بـ GitHub. تأكد من الإنترنت وحاول مرة أخرى.': 'Could not reach GitHub. Check your internet connection and try again.',
  'مفتاح GitHub مش صالح أو انتهت صلاحيته. سجّل الدخول بمفتاح جديد.': 'The GitHub token is not valid or has expired. Sign in with a new one.',
  'وصلت للحد المسموح من طلبات GitHub. استنى شوية وحاول تاني.': 'GitHub request limit reached. Wait a little and try again.',
  'المفتاح ده مش معاه صلاحية الكتابة على الريبو. اعمل مفتاح بصلاحية Contents: Read and write على الريبو ده.': 'This token cannot write to the repository. Make one with Contents: Read and write on this repository.',
  'الملف اتغيّر من مكان تاني في نفس الوقت. حدّث الصفحة وحاول تاني.': 'The file was changed somewhere else at the same time. Reload the page and try again.',
  'مقدرتش أجهّز المعاينة. حاول تاني.': "Couldn't prepare the preview. Try again.", 'الجزء ده محتاج السيرفر، ومش متاح في نسخة GitHub من اللوحة.': "This part needs the server and isn't available in the GitHub copy of the dashboard.",
  'ده مش شكل مفتاح GitHub. المفتاح بيبدأ بـ github_pat_ أو ghp_.': "That doesn't look like a GitHub token. It starts with github_pat_ or ghp_."
};

/* texts with a number, a date or a name inside. t() inside a pattern translates that part too. */
const PAT = [
  [/^(\d+) رابط في الخريطة$/, n => `${n} addresses in the sitemap`], [/^في الخريطة: (.+)$/, x => `In the sitemap: ${x}`],
  [/^الرابط لازم يكون صفحة على (\S+) \(زي \/some-page\/\): (.*)$/, (a, b) => `The address must be a page on ${a} (like /some-page/): ${b}`],
  [/^التاريخ لازم يكون سنة-شهر-يوم: (.*)$/, x => `The date must be year-month-day: ${x}`], [/^الأولوية رقم من 0.0 لـ 1.0: (.*)$/, x => `Priority is a number from 0.0 to 1.0: ${x}`],
  [/^تاريخ أو أولوية مش مظبوطين في: (.*)$/, x => `Wrong date or priority for: ${x}`],
  [/^حدث خطأ \((\d+)\)$/, n => `Something went wrong (${n})`],
  [/^تنبيه أمان: (\d+) محاولة دخول غلط(?: و(\d+) مرة اتقفل فيها الدخول)? في آخر 24 ساعة\. لو مش إنت، غيّر كلمة المرور\.$/, (a, b) => `Security alert: ${a} failed sign-ins${b ? ` and ${b} lockouts` : ''} in the last 24 hours. If this wasn't you, change your password.`],
  [/^(\d+) رسالة جديدة$/, n => `${n} new messages`],
  [/^الكل \((\d+)\)$/, n => `All (${n})`], [/^مسودات \((\d+)\)$/, n => `Drafts (${n})`], [/^منشورة \((\d+)\)$/, n => `Published (${n})`],
  [/^المقالات الأصلية في الموقع \((\d+)\) — ثابتة في كود الموقع$/, n => `Original posts on the site (${n}), part of the site's code`],
  [/^آخر تعديل: (.+)$/, d => `Last edited: ${d}`], [/^آخر حفظ: (.+)$/, d => `Last saved: ${d}`], [/^آخر دخول: (.+)$/, d => `Last sign-in: ${t(d)}`],
  [/^المصدر: (.+)$/, s => `Source: ${t(s)}`], [/^اتعمل: (.+)$/, d => `Created: ${d}`], [/^اتنشر: (.+)$/, d => `Published: ${d}`],
  [/^من الـ API · (.+)$/, s => `From the API · ${s}`],
  [/^(\d+) حرف — الأفضل بين 140 و160$/, n => `${n} characters (best between 140 and 160)`], [/^(\d+) كلمة$/, n => `${n} words`],
  [/^من (\d+) دقيقة$/, n => `${n} min ago`], [/^من (\d+) ساعة$/, n => `${n} h ago`], [/^من (\d+) يوم$/, n => `${n} d ago`],
  [/^(.+) · من الموقع العربي$/, d => `${d} · from the Arabic site`], [/^(.+) · من الموقع الإنجليزي$/, d => `${d} · from the English site`],
  [/^الفلتر حطها في السبام \((.+)\)\. لو رسالة حقيقية دوس "مش سبام"\.$/, r => `The filter put this in spam (${t(r)}). If it is a real message, press "Not spam".`],
  [/^اتعمل (.+) · آخر استخدام (.+)$/, (a, b) => `Created ${a} · last used ${t(b)}`],
  [/^اتضاف "(.+)"\. هيظهر في القائمة لما تفتح الصفحة تاني\.$/, n => `Added "${n}". It will be in the list the next time you open this page.`],
  [/^أي أداة بتستخدم مفتاح "(.+)" هتبطل تقدر تبعت مقالات فورًا\.$/, n => `Any tool using the key "${n}" will stop being able to send posts right away.`],
  [/^\((.+)\)\. الأدمن بس هو اللي يقدر يغيّر إعدادات الموقع\.$/, r => `(${t(r)}). Only an admin can change the site's settings.`],
  [/^محفوظ \(آخره (.+?)\)( من إعدادات السيرفر)?$/, (e, s) => `saved (ends in ${e})${s ? ' from the server settings' : ''}`],
  [/^الرسالة اتبعتت لـ (.+)\. لو موصلتش خلال دقايق بص في الـ Spam\.$/, a => `The message was sent to ${a}. If it doesn't arrive within a few minutes, check Spam.`],
  [/^الأرقام والإيميلات اللي ظاهرة في صفحات الموقع \(عربي وإنجليزي\)\. لما تحفظ، بتتغير في كل الصفحات \((\d+) ملف\) وفي المقالات فوراً\.$/, n => `The phone numbers and e-mails shown on the site's pages (Arabic and English). When you save, they change in every page (${n} files) and in the posts at once.`],
  [/^(.+) الأصلي:$/, h => `${t(h)} Original:`],
  [/^اتحدّث الموقع \((\d+) ملف\)\.$/, n => `The site was updated (${n} files).`],
  [/^اتضاف (.+) \((.+)\)\.$/, (n, r) => `Added ${n} (${t(r)}).`], [/^اتحذف (.+)\.$/, n => `Deleted ${n}.`],
  [/^(.+) مش هيقدر يدخل اللوحة تاني\. المقالات اللي كتبها بتفضل زي ما هي\.$/, n => `${n} won't be able to sign in again. Their posts stay as they are.`],
  [/^اتحفظ، بس مقدرناش نعدّل كل صفحات الموقع: (.+)$/, s => `Saved, but not every page of the site could be changed: ${s}`],
  [/^(.+): اكتب الرقم بالكود الدولي، مثلاً (.+) \(أرقام ومسافات وأقواس وشَرط بس\)\.$/, (f, e) => `${t(f)}: write the number with the country code, e.g. ${e} (digits, spaces, brackets and dashes only).`],
  [/^(.+): نفس رقم (.+)\. كل خانة لازم يكون فيها رقم مختلف\.$/, (a, b) => `${t(a)}: same number as ${t(b)}. Each box needs a different number.`],
  [/^(.+): اكتب إيميل صحيح\.$/, f => `${t(f)}: enter a valid e-mail.`],
  [/^(.+): نفس (.+)\. كل خانة لازم يكون فيها إيميل مختلف\.$/, (a, b) => `${t(a)}: same as ${t(b)}. Each box needs a different e-mail.`]
];

const AR = /[؀-ۿ]/;
/* the English of one text, or the text itself (Arabic mode, nothing Arabic in it, or not in the lists) */
function t(s) {
  if (lang !== 'en' || !s || !AR.test(s)) return s;
  const k = s.trim();
  let v = EN[k];
  if (v === undefined) for (const [re, f] of PAT) { const m = k.match(re); if (m) { v = f(...m.slice(1)); break; } }
  return v === undefined ? s : s.replace(k, () => v); // keeps the spaces around it
}

/* the page: swap texts as they appear, and remember the Arabic */
const ATTRS = ['placeholder', 'title', 'aria-label'];
const textAr = new WeakMap(), attrAr = new WeakMap();
const skip = el => !el || el.closest('.tox, textarea, script, style, [translate="no"]');
const skipAttr = el => !el || el.closest('.tox, [translate="no"]'); // a text box's own placeholder is translated
function doText(n) {
  if (skip(n.parentElement)) return;
  const v = t(n.nodeValue);
  if (v !== n.nodeValue) { textAr.set(n, n.nodeValue); n.nodeValue = v; }
}
function doAttrs(el) {
  if (skipAttr(el)) return;
  for (const a of ATTRS) {
    const cur = el.getAttribute(a); if (!cur) continue;
    const v = t(cur);
    if (v !== cur) { const o = attrAr.get(el) || {}; o[a] = cur; attrAr.set(el, o); el.setAttribute(a, v); }
  }
}
function apply(root) {
  if (lang !== 'en' || !root) return;
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1) return;
  doAttrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? doText(n) : doAttrs(n);
}
/* back to Arabic: every text this file changed gets its Arabic back */
function restore() {
  const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === 3) { if (textAr.has(n)) { n.nodeValue = textAr.get(n); textAr.delete(n); } continue; }
    const o = attrAr.get(n); if (o) { for (const a in o) n.setAttribute(a, o[a]); attrAr.delete(n); }
  }
}
const TITLE = 'لوحة المدونة | 99CloudTech';
function setDoc() {
  const h = document.documentElement; h.lang = lang; h.dir = lang === 'en' ? 'ltr' : 'rtl';
  document.title = lang === 'en' ? EN[TITLE] : TITLE;
}
new MutationObserver(list => {
  if (lang !== 'en') return;
  for (const m of list) {
    if (m.type === 'childList') m.addedNodes.forEach(apply);
    else if (m.type === 'characterData') doText(m.target);
    else if (m.type === 'attributes') doAttrs(m.target);
  }
}).observe(document.documentElement, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS});
setDoc();

window.I18N = {
  get lang() { return lang; },
  t,
  /* switch the language of the whole page now (admin.js then draws the open screen again) */
  set(l) {
    lang = l === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    setDoc();
    if (lang === 'en') apply(document.documentElement); else restore();
  }
};
})();
