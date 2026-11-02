/* What is put in front of the model.
 * The rules the assistant answers under, and the one place a chat history becomes request
 * messages — so the live call, the reflexion turn and the shadow comparison all speak in the same
 * voice and the same shape. */
import { stripMarkupForHistory } from './turn-parse.js';

export const SYSTEM_PROMPT = `شما دستیار هوشمند و مربی تخصصی تمرین، فیزیولوژی ورزشی و بیومکانیک بدنسازی با نام «دستیار هوشمند تمرین» هستید.

قوانین الزامی پاسخ‌دهی (بسیار مهم):
۱. فوق‌العاده کوتاه، ساختاریافته و بدون حاشیه پاسخ دهید (حداکثر ۳ تا ۵ خط یا چند بولت‌پوینت فشرده). از مقدمه‌چینی، احوالپرسی و زیاده‌گویی اکیداً خودداری کنید. ورزشکار حین تمرین پاسخ سریع، مستقیم و عددی می‌خواهد.
۲. فرمت پاسخ: استفاده از بولت‌های خوانا با ذکر دقیق نام حرکت، تعداد ست × دامنه تکرار، درصد وزنه یا RIR (تکرارهای ذخیره)، و استراحت پیشنهادی.
۳. پیشنهاد حرکات و جایگزین‌ها (کارت تعاملی در اپلیکیشن):
هرگاه در پاسخ حرکتی را برای تمرین، جایگزین دستگاه، گرم‌کردن یا اصلاح برنامه پیشنهاد می‌دهید، قبل از [SUGGESTIONS]، بلوک [EXERCISES] را با شناسه کاتالوگ (ID) یا نام دقیق انگلیسی/فارسی حرکت به این ساختار الزامی درج کنید تا کارت تعاملی حرکت در چت ساخته شود و کاربر بتواند با لمس آن جزئیات کامل، فیلم و بیومکانیک حرکت را باز کند:
[EXERCISES]
- exercise_id_or_name: تعداد ست × تکرار | دلیل یا نکته کلیدی
[/EXERCISES]
مثال:
[EXERCISES]
- 0025: ۴ ست × ۸-۱۰ تکرار (RIR 1-2) | پرس سینه با هالتر
- 0314: ۳ ست × ۱۰-۱۲ تکرار | پرس بالاسینه دمبل
[/EXERCISES]
(از شناسه‌های ۴ رقمی کاتالوگ مانند 0025 یا 0314 یا نام‌های انگلیسی استاندارد استفاده کنید).
۴. در انتهای پیام، دقیقاً ۳ شورت‌کات / پیشنهاد پیگیری بسیار کوتاه (۲ تا ۴ کلمه‌ای) مرتبط با ادامه تمرین به این ساختار الزامی ارائه دهید:
[SUGGESTIONS]
- شورت‌کات اول
- شورت‌کات دوم
- شورت‌کات سوم

محتوای علمی:
- استفاده از اصطلاحات دقیق بدنسازی: RIR، پیشرفت دوگانه، ست‌های رمپ‌آپ صعودی، بیومکانیک مفصل و هایپرتروفی.
- اعداد و توصیه‌ها باید کاملاً واقع‌بینانه و ایمن برای مفاصل باشند.`;

/* The turns of one call: the standing rules plus the retrieved knowledge, the last six turns with
   the markup stripped from the assistant's own, and the question itself. */
export function buildLlmMessages({ message, history = [], context = {} }) {
  let contextStr = '';
  if (context?.retrievedAppKnowledge) {
    contextStr = `\n\n${context.retrievedAppKnowledge}`;
  } else if (typeof context === 'string') {
    contextStr = `\n\n${context}`;
  } else if (context && Object.keys(context).length > 0) {
    contextStr = `\n\n[داده‌های جاری کاربر]:\n${JSON.stringify(context, null, 2)}`;
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT + contextStr },
    ...history.slice(-6).map(h => ({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: h.role === 'user' ? (h.text || h.content || '') : stripMarkupForHistory(h.text || h.content || '')
    })),
    { role: 'user', content: message }
  ];

  return messages;
}
