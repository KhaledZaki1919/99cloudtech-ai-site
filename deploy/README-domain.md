# رفع الموقع على الدومين (99cloudtech.com)

السيرفر: Ubuntu + Apache + PHP 8.4 (لوحة Virtualmin). الموقع الجديد:
- صفحات جاهزة (HTML/CSS/JS).
- PHP للفورم (`api/forms.php`) وللإعدادات العامة (`api/settings.php`).
- **لوحة تحكم على السيرفر نفسه:** https://99cloudtech.com/admin/

كل ده شغال على السيرفر لوحده، من غير جهازك ومن غير GitHub.

## لوحة التحكم (/admin)

| القسم | فيه إيه |
|---|---|
| الرسائل | كل رسايل فورم التواصل وطلبات الأسعار (جديدة، تم الرد، سبام، حذف) |
| الإعدادات | مفاتيح reCAPTCHA (Site key + Secret key)، والإيميل اللي الرسايل بتوصل عليه |
| الأمان | تغيير كلمة المرور + سجل الدخول والمحاولات الغلط |

- **أي تعديل في الإعدادات بيشتغل على الموقع فوراً.** الصفحات بتجيب الـ Site key من `api/settings.php`، فمفيش داعي لبناء الموقع من جديد ولا لرفع ملفات.
- **أول دخول:** هتلاقي صفحة "إعداد لوحة التحكم":
  1. اكتب الكود اللي في `D:\web2\99cloudtech-local\admin-setup-code.txt`.
  2. اختار كلمة مرور (12 حرف على الأقل).
  3. الكود بيبطل يشتغل بعد كده خالص.
- **الحماية:**
  - كلمة المرور متخزنة Argon2id (مش متخزنة نفسها).
  - 8 محاولات كل 15 دقيقة لكل IP.
  - الجلسة بتنتهي بعد ساعتين من غير استخدام، أو بعد 12 ساعة في كل الأحوال.
  - الكوكي شغال على `/admin` بس، وبيتبعت على HTTPS بس.
  - كل فورم عليه CSRF token.
  - لازم تكتب كلمة المرور تاني عشان تغيّر المفاتيح أو الإيميل.
  - تغيير كلمة المرور بيطلّع أي حد تاني داخل.

## أماكن البيانات (برّه public_html)

```
/home/nine9cloudtech.com/99cloudtech-data/
  settings.json   الإعدادات اللي اتغيرت من /admin (المفتاح السري، الإيميلات، hash كلمة المرور)
  leads/          الرسايل (ملف JSON لكل رسالة)
  sessions/       جلسات لوحة التحكم
  rate/           عدّادات الحماية من التكرار
  security.log    سجل الأمان
```

مفيش لينك على النت بيوصل للفولدر ده. القيم الأولى (قبل أي تعديل من اللوحة) موجودة في `api/config.php`.
`api/.htaccess` بيمنع فتح `config.php` و `lib.php` وأي ملف json أو log.

## 1. اعمل الحزمة

```
node deploy/make-domain.js
```

بيطلع `D:\web2\99cloudtech-domain.zip` (وفولدر بنفس الاسم)، وكود الإعداد في `99cloudtech-local\admin-setup-code.txt`.

## 2. خطة الرفع (متفق عليها)

**قبل الرفع:**
- **نسخة احتياطية:** موجودة على جهازك في `D:\web2\backup-wordpress-2026-12-21` (الملفات كاملة + قاعدة البيانات).

**أثناء الرفع:**
- **WordPress بيتنقل، مش بيتمسح:** ملفاته بتروح على `/home/nine9cloudtech.com/wp-old-2026-12-21` (برّه `public_html`). قاعدة البيانات **مش بنلمسها**.
- **اللي مش بيتلمس خالص:**
  - roundcube و squirrelmail (الإيميل)
  - phpmyadmin
  - cdn و iso و promotions و icon و stats
  - sip.html و `.well-known` و `.user.ini`
  - الملفات القديمة المتبقية
  - `my.99cloudtech.com` (WHMCS والدفع) و `sbc`
- **بيتفك ملف الـ zip جوه `public_html`.** الملفات اللي بتتبدّل مع WordPress: `.htaccess` و `robots.txt` و `sitemap.xml` و `llms.txt`.

**بعد الرفع:**
- **الرجوع:** ترجّع ملفات WordPress من `wp-old-2026-12-21` لمكانها، في دقيقة تقريباً.

## 3. إعدادات السيرفر

- PHP للدومين: 8.4 (شغال فعلاً).
- `mod_headers` مقفول على Apache. الموقع شغال عادي من غيره، والكاش شغال من خلال `mod_expires`. عشان تشتغل هيدرز الأمان (HSTS / CSP)، الأدمن بتاع السيرفر يشغّل: `a2enmod headers && systemctl reload apache2`.
- لوحة التحكم بتبعت هيدرز الأمان بتاعتها بنفسها من PHP، فمش محتاجة `mod_headers`.
- الإيميل: Postfix شغال على السيرفر. اتأكد إن `no-reply@99cloudtech.com` موجود، أو غيّر "تتبعت من" في /admin ← الإعدادات. وبعدين جرّب زرار "ابعت رسالة تجربة".

## 4. جرّب بعد الرفع

- افتح https://99cloudtech.com و https://99cloudtech.com/ar/.
- اللينكات القديمة: https://99cloudtech.com/home/ لازم يحوّل للرئيسية، و http:// و www لازم يحوّلوا لـ https://99cloudtech.com.
- https://99cloudtech.com/admin/: اعمل الإعداد الأول، وبعدين حط الـ Secret key في الإعدادات.
- ابعت رسالة من https://99cloudtech.com/contact-us/ واتأكد إنها ظهرت في "الرسائل" ووصلت الإيميل.
- الصفحات دي لازم ترجع **403**:
  - https://99cloudtech.com/api/config.php
  - https://99cloudtech.com/api/lib.php
- الإيميل (roundcube) و phpMyAdmin لازم يفتحوا زي الأول.

## 5. Google

في Search Console ابعت `https://99cloudtech.com/sitemap.xml`. اللينكات القديمة اللي ملهاش صفحة جديدة متحولة في `.htaccess` (قسم "pages of the old WordPress site").

## تحديث الموقع بعد كده

- **الإعدادات والمفاتيح والرسايل:** من /admin على طول.
- **تعديل في الصفحات أو مقال جديد في المدونة:** المقالات لسه بتتكتب في لوحة التحكم المحلية. شغّل `node deploy/make-domain.js` وارفع الملفات اللي اتغيرت. **متمسحش** فولدر `99cloudtech-data`.
