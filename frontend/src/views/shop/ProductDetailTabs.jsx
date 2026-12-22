export default function ProductDetailTabs({
  activeTab,
  setActiveTab,
  description,
  specs,
  supplementDetails,
  SupplementFactsTable,
  SupplementDirections,
}) {
  const tabs = [
    { id: 'info', label: 'مشخصات کالا' },
    ...(supplementDetails
      ? [
          { id: 'facts', label: 'ارزش غذایی' },
          { id: 'directions', label: 'نحوه مصرف' }
        ]
      : [])
  ]

  return (
    <>
      <div className="flex overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1 text-[13px] font-bold">
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2.5 text-center transition-all ${
              activeTab === tab.id
                ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <div className="space-y-3">
          {description && (
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
              <h4 className="m-0 text-[16px] font-black text-[var(--label)]">معرفی کالا</h4>
              <p className="mt-2 mb-0 text-[13.5px] font-medium leading-[1.9] text-[var(--label-2)]">
                {description}
              </p>
            </div>
          )}

          {specs.length > 0 && (
            <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xs">
              <div className="border-b border-[var(--border)] px-4 py-3 text-[16px] font-black text-[var(--label)]">
                مشخصات فنی
              </div>
              <div className="divide-y divide-[var(--border)]">
                {specs.map((spec, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 px-4 py-3 text-[13.5px]">
                    <span className="text-[var(--label-3)]">{spec.label || spec.key}</span>
                    <span className="text-end font-bold text-[var(--label)]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!description && specs.length === 0 && !supplementDetails && (
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center text-[13px] text-[var(--label-3)]">
              توضیحات تکمیلی برای این کالا ثبت نشده است.
            </div>
          )}
        </div>
      )}

      {activeTab === 'facts' && supplementDetails && (
        <SupplementFactsTable supplementDetails={supplementDetails} />
      )}

      {activeTab === 'directions' && supplementDetails && (
        <SupplementDirections supplementDetails={supplementDetails} specs={specs} />
      )}
    </>
  )
}
