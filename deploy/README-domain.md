# رفع الموقع على الدومين (99cloudtech.com)

الدومين دلوقتي عليه WordPress على استضافة Apache/LiteSpeed (cPanel). النسخة الجديدة ملفات جاهزة
(HTML/CSS/JS) + ملف PHP واحد بيستقبل رسائل الفورم ويبعتها على الإيميل.

## 1. اعمل الحزمة

```
node deploy/make-domain.js
```

بيطلع `D:\web2\99cloudtech-domain.zip` (وفولدر بنفس الاسم). لو المفتاح السري بتاع reCAPTCHA محفوظ في
لوحة التحكم المحلية (الإعدادات ← مفاتيح reCAPTCHA) بيتحط تلقائياً في `api/config.php`.

## 2. قبل ما تمسح أي حاجة: نسخة احتياطية من WordPress

في cPanel:
- **Backup** ← Download a Full Account Backup، أو على الأقل:
- **File Manager** ← اختار كل محتويات `public_html` ← Compress ← نزّل الملف.
- **phpMyAdmin** ← قاعدة بيانات WordPress ← Export.

## 3. شيل WordPress من public_html

- في File Manager اعمل فولدر **برّه** `public_html` (مثلاً `wordpress-old`) وانقل له كل ملفات WordPress
  (`wp-admin`, `wp-content`, `wp-includes`, `index.php`, `wp-config.php`, `.htaccess` …).
- متمسحش قاعدة البيانات، سيبها لحد ما تتأكد إن كله تمام.
- **متلمسش** أي فولدر خاص بـ `my.99cloudtech.com` (منطقة العملاء) لو موجود جوه public_html.

## 4. ارفع الموقع الجديد

- File Manager ← `public_html` ← Upload ← `99cloudtech-domain.zip` ← بعد الرفع: Extract.
- اتأكد إن `.htaccess` موجود (Settings ← Show Hidden Files) وإن فيه فولدر `api` جواه `forms.php`.
- امسح ملف الـ zip من public_html بعد الفك.

## 5. إعدادات الاستضافة

- **MultiPHP Manager**: نسخة PHP للدومين **8.0 أو أحدث**.
- **Email Accounts**: اعمل `no-reply@99cloudtech.com` (أو غيّر `mail_from` في `api/config.php` لإيميل موجود
  على الدومين). الرسائل بتروح لـ `support@99cloudtech.com` (`mail_to`).
- **SSL/TLS Status**: اتأكد إن الشهادة شغالة على `99cloudtech.com` و `www.99cloudtech.com`.
- لو فيه **LiteSpeed Cache** أو CDN: اعمل Purge All.

## 6. جرّب

- افتح https://99cloudtech.com و https://99cloudtech.com/ar/
- http://99cloudtech.com و https://www.99cloudtech.com لازم يحوّلوا لـ https://99cloudtech.com
- لينك قديم زي https://99cloudtech.com/home/ لازم يحوّل للرئيسية.
- ابعت رسالة من https://99cloudtech.com/contact-us/ (علّم على reCAPTCHA) واتأكد إنها وصلت الإيميل.
  نسخة من كل رسالة بتتحفظ في فولدر `99cloudtech-leads` جنب public_html (مش ظاهر على النت).
- https://99cloudtech.com/api/config.php لازم يرجع **403** (يعني محمي).

## 7. Google

في Search Console ابعت `https://99cloudtech.com/sitemap.xml`. اللينكات القديمة اللي ملهاش صفحة جديدة
متحولة في `.htaccess` (قسم "pages of the old WordPress site").

## تحديث الموقع بعد كده

أي تعديل (مقال جديد من لوحة التحكم المحلية، أو تعديل في الكود): شغّل `node deploy/make-domain.js` تاني
وارفع الملفات اللي اتغيرت (أو الـ zip كله) فوق القديم. **متمسحش** `api/config.php` لو عدّلته بإيدك.
