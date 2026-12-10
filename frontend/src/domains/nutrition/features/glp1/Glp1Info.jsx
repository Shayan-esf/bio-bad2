import CardIcon from '@shared/ui/CardIcon.jsx'

export default function Glp1Info({ close }) {
  return (
    <div dir="rtl" className="space-y-4 pb-2 text-(--label)">
      <header className="flex items-center gap-3">
        <CardIcon name="info" tone="blue" size="md" />
        <h2 className="text-base font-black">راهنمای همراه درمان GLP-1</h2>
      </header>
      <dl className="space-y-3 text-sm leading-relaxed">
        <div><dt className="font-bold">تزریق و حال روزانه</dt><dd className="text-(--label-2)">زمان تزریق انجام‌شده و حال روزانه‌ات را ثبت کن تا بتوانی آن‌ها را کنار هم مرور کنی.</dd></div>
        <div><dt className="font-bold">آب و پروتئین</dt><dd className="text-(--label-2)">مقدارهای امروز از دفتر آب، وعده‌های ثبت‌شده و روتین تغذیه خوانده می‌شوند.</dd></div>
        <div><dt className="font-bold">روند وزن</dt><dd className="text-(--label-2)">تغییر وزن از اولین وزن ثبت‌شده در روز اولین تزریق یا بعد از آن تا آخرین وزن محاسبه می‌شود.</dd></div>
      </dl>
      <button type="button" className="btn w-full" onClick={close}>بستن</button>
    </div>
  )
}
