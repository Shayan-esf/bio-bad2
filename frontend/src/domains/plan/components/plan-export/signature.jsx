import Icon from '@shared/ui/Icon.jsx'

export function renderSignature({ coachTitle, customStampUrl, docCoachName, docCode, theme }) {
  return (
    <div className="border-t-2 border-neutral-300 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print-break-inside-avoid">
                  <div className="space-y-1 text-[10.5px] text-neutral-600 max-w-lg">
                    <div className="font-extrabold text-neutral-800 flex items-center gap-1.5">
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
                    <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50/60 text-center w-full sm:w-auto min-w-[130px] space-y-1">
                      <div className="text-[9.5px] font-bold text-neutral-500">
                        امضای تعهد ورزشکار
                      </div>
                      <div className="h-8 border-b border-dashed border-neutral-300 flex items-end justify-center text-[9px] text-neutral-400">
                        محل امضا
                      </div>
                      <div className="text-[8.5px] text-neutral-400">
                        تعهد به اجرای دقیق
                      </div>
                    </div>

                    {/* Coach Official Stamp & Seal */}
                    {customStampUrl ? (
                      <div className="p-2 rounded-xl border border-neutral-200 text-center w-full sm:w-auto">
                        <img
                          src={customStampUrl}
                          alt="مهر مربی"
                          className="w-24 h-24 object-contain mx-auto"
                        />
                        <div className="text-[9px] font-bold text-neutral-700 mt-1">{docCoachName}</div>
                      </div>
                    ) : (
                      <div
                        className={`p-3 rounded-2xl border-2 border-dashed text-center w-full sm:w-auto min-w-[190px] space-y-1 ${theme.stampBorder}`}
                      >
                        <div className="text-[9px] font-bold tracking-wider uppercase opacity-80">
                          تأییدیه رسمی فدراسیونی و فنی
                        </div>
                        <div className="font-black text-sm text-neutral-900">
                          {docCoachName}
                        </div>
                        <div className="text-[9px] text-neutral-500 font-sans">
                          {coachTitle}
                        </div>
                        <div className="text-[9px] font-mono font-bold pt-0.5 text-emerald-700">
                          ✓ BioPod Verified Trainer
                        </div>
                        <div className="text-[8.5px] font-mono text-neutral-400">
                          کد ثبت: {docCode}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
  )
}

export function renderFooter({ docCode, todayJalali }) {
  return (
    <div className="border-t border-neutral-200 pt-2 flex items-center justify-between text-[9.5px] text-neutral-400 font-mono print-break-inside-avoid">
                <span>تولید شده توسط سامانه هوشمند BioPod High-Performance Platform • نسخه رسمی چاپی</span>
                <span>شناسه سند: {docCode} • تاریخ چاپ: {todayJalali}</span>
              </div>
  )
}
