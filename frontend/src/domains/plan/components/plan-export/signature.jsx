import Icon from '@shared/ui/Icon.jsx'

export function renderSignature({ coachTitle, customStampUrl, docCoachName, docCode, theme }) {
  return (
    <div className="border-t border-slate-300 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print-break-inside-avoid">
      <div className="space-y-1 text-[10.5px] text-slate-700 max-w-lg leading-relaxed">
        <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
          <Icon name="shield-check" size={14} className="text-emerald-600" />
          <span>توصیه‌های ایمنی و سلامت فیزیولوژیک:</span>
        </div>
        <div>
          ۱. گرم‌کردن سیستم مفصلی و قلبی‌عروقی پیش از شروع ست‌های سنگین الزامی است.
        </div>
        <div>
          ۲. در صورت بروز هرگونه احساس درد مفصلی حاد یا افت فشار، فوراً تمرین را متوقف و به مربی اطلاع دهید.
        </div>
        <div>
          ۳. هیدراتاسیون مداوم در حین تمرین و خواب باکیفیت (۷ الی ۸ ساعت) ضامن اثربخشی این پروتکل است.
        </div>
      </div>

      {/* Official Stamp & Sign Box */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto justify-center sm:justify-end">
        {/* Trainee Acceptance Box */}
        <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-center w-full sm:w-auto min-w-[132px] space-y-1">
          <div className="text-[10px] font-bold text-slate-600">
            امضای تعهد ورزشکار
          </div>
          <div className="h-9 border-b border-dashed border-slate-300 flex items-end justify-center text-[9.5px] text-slate-500">
            محل امضا
          </div>
          <div className="text-[9px] text-slate-500">
            تعهد به اجرای دقیق
          </div>
        </div>

        {/* Coach Official Stamp & Seal */}
        {customStampUrl ? (
          <div className="p-2 rounded-xl border border-slate-200 text-center w-full sm:w-auto bg-white">
            <img
              src={customStampUrl}
              alt="مهر مربی"
              className="w-24 h-24 object-contain mx-auto"
            />
            <div className="text-[9.5px] font-bold text-slate-800 mt-1">{docCoachName}</div>
          </div>
        ) : (
          <div
            className={`p-3 rounded-2xl border-2 border-dashed text-center w-full sm:w-auto min-w-[190px] space-y-1 ${theme.stampBorder}`}
          >
            <div className="text-[9.5px] font-bold opacity-85">
              تأییدیه رسمی فدراسیونی و فنی
            </div>
            <div className="font-black text-sm text-slate-900">
              {docCoachName}
            </div>
            <div className="text-[9.5px] text-slate-600">
              {coachTitle}
            </div>
            <div className="text-[9.5px] font-bold pt-0.5 text-emerald-700" dir="ltr">
              ✓ BioPod Verified Trainer
            </div>
            <div className="text-[9px] text-slate-500 tabular-nums">
              کد ثبت: <span dir="ltr">{docCode}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function renderFooter({ docCode, todayJalali }) {
  return (
    <footer className="border-t border-slate-200 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 print-break-inside-avoid tabular-nums">
      <span>تولید شده توسط سامانه هوشمند BioPod High-Performance Platform · نسخه رسمی چاپی</span>
      <span>شناسه سند: <span dir="ltr">{docCode}</span> · تاریخ چاپ: {todayJalali}</span>
    </footer>
  )
}
