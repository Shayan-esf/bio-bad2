---
character_id: araz
display_name_fa: آراز
display_name_en: Araz
species: human
references:
  turnaround: 01-turnaround.png
  expressions: 02-expressions.png
  poses_and_details: 03-poses-details.png
---

# شناسنامهٔ آراز

آراز یک شخصیت انسانی بزرگسال در سبک انیمیشن سه‌بعدی بیوپاد است. برای روایت‌های مرتبط با گرم‌کردن، تمرین قدرتی، نمایش ثبت ست و چالش‌های تمرینی از او استفاده کن.

در دارایی‌های قدیمی پروژه با نام «آراد» و شناسهٔ `arad` آمده است. در این بسته و خروجی جدید از «آراز» و `araz` استفاده کن.

## مشخصات ثابت

| ویژگی | مرجع |
| --- | --- |
| چهره و مو | موهای بلوطی پرپشت و شانه‌خورده به بالا، ابروی مشخص، چشم قهوه‌ای، صورت بی‌ریش، پوست گرم روشن تا متوسط |
| لباس پایه | تی‌شرت ورزشی آبی کاربنی آستین کوتاه، شلوارک سرمه‌ای، جوراب سفید و کتانی آبی و سفید |
| لوگو | نشان بیوپاد وسط سینه، مطابق فایل رسمی [biopod_mark.svg](../../../../public/biopod_mark.svg). حلقهٔ باز و نقطهٔ جدا در بالا سمت راست آبی `#155DFC` و قوس لبخند آبی روشن `#6796FE` است. رنگ لباس از فضای خالی نشان دیده شود و دورخط سفید، زمینهٔ سفید یا هاله به نشان اضافه نشود. |
| تناسب و حرکت | تناسب ورزشی طبیعی و بزرگسال، حرکت کنترل‌شده و دست‌ها و کفش‌های هم‌مقیاس در نماهای مختلف |
| لحن | پرانرژی و رفیقانه. برای انگیزه دادن از شوخی با موقعیت و نمایش یک قدم قابل انجام استفاده می‌کند. |

**نمونهٔ دیالوگ** «ست بعدی که تموم شد، وزنه و تکرارت رو ثبت کن.»

## سه شیت مرجع

1. [نماهای کامل بدن](01-turnaround.png) برای قفل چهره، قد نسبی و سیلوئت لباس.
2. [چهره و حالت‌ها](02-expressions.png) برای لبخند، تمرکز، کنجکاوی و واکنش در کلوزآپ.
3. [ژست، جزئیات لباس و رنگ](03-poses-details.png) برای حرکت، کفش، بافت و جای لوگو.

منبع تصویری هویت در پروژه `docs/چالش ها/عکس ها/arad-reference.png.jpg` است. برای تطبیق دقیق نشانه روی لباس با فایل رسمی برند، آن را در مرحله تدوین یا کامپوزیت بررسی کن.

## بلوک پرامپت قابل کپی

```text
Use Araz's attached character sheets as identity references. Preserve the same adult human face, hairstyle, body proportions and base outfit across shots. Use the official biopod_mark.svg centered on the chest: open ring and upper-right dot in #155DFC, inner smile in #6796FE. Garment shows through every gap. No white outline, white fill, backing or glow. Match the requested pose and expression to the reference sheets. Keep lighting, camera orientation and props continuous between connected shots.
```

برای تولید چندکلیپی، نمای کامل و شیت مرتبط با صحنه را به مدل بده. کلیپ‌ها را با زاویهٔ بدن، حالت دست‌ها و جای اشیا به هم پیوند بده.
