export const DEFAULT_AUTH_CONFIG = {
  passkeys: {
    enabled: true,
    name: 'کلیدهای عبور امن (Passkeys / WebAuthn)',
    descFa: 'ورود بدون رمز با بیومتریک (اثرانگشت و تشخیص چهره یا پین سخت‌افزاری دستگاه)',
    userVerification: 'required',
  },
  password: {
    enabled: true,
    name: 'ورود سنتی با نام کاربری و رمز عبور',
    descFa: 'امکان ورود و ثبت‌نام با رمزعبور متنی و ایمیل',
    minLength: 6,
    requireSpecialChar: false,
    maxAttempts: 5,
  },
  deviceLink: {
    enabled: true,
    name: 'پیوند دستگاه‌ها و ورود با کد QR (Device Linking)',
    descFa: 'ورود سریع در گوشی با اسکن کد QR از مرورگر لاگین‌شده',
    ttlMinutes: 5,
  },
  magicLink: {
    enabled: true,
    name: 'ورود با لینک ایمیلی و توکن یکبار مصرف (Magic Link)',
    descFa: 'ارسال لینک جادویی ورود موقت به ایمیل کاربر',
    ttlMinutes: 15,
  },
  smsOtp: {
    enabled: false,
    name: 'ورود سریع با پیامک (SMS OTP)',
    descFa: 'احراز هویت با ارسال کد پیامکی یکبارمصرف به شماره موبایل کاربر',
    provider: 'kavenegar',
    apiKey: '',
    template: 'biopad_verify',
  },
  googleOAuth: {
    enabled: false,
    name: 'ورود با حساب گوگل (Google Sign-In / OAuth 2.0)',
    descFa: 'ورود با یک کلیک از طریق اکانت جیمیل کاربر',
    clientId: '',
    clientSecret: '',
  },
  guestMode: {
    enabled: true,
    name: 'حالت مهمان و تمرین آفلاین بدون ثبت‌نام',
    descFa: 'اجازه ورود به محیط تمرین و استفاده موقت بدون ایجاد حساب',
    allowSync: false,
  },
  inviteOnly: {
    enabled: false,
    name: 'حالت ثبت‌نام انحصاری با کد دعوت (Invite-Only)',
    descFa: 'کاربران جدید تنها با داشتن کد دعوت معتبر قادر به ثبت‌نام هستند',
  },
}