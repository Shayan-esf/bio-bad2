import ChangelogCard from './ChangelogCard.jsx'

export default function ChangelogList({
  loading,
  filtered,
  handleOpenLivePreview,
  handleToggleActive,
  openEditForm,
  handleDelete,
}) {
  return loading ? (
    <div className="p-10 text-center text-sm text-[var(--label-3)]">
      در حال دریافت اطلاعات نسخه‌ها...
    </div>
  ) : filtered.length === 0 ? (
    <div className="p-12 text-center rounded-2xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-3)]">
      هیچ نسخه‌ای یافت نشد. می‌توانید با دکمه بالا اولین چنج‌لاگ را ثبت کنید.
    </div>
  ) : (
    <div className="grid gap-3">
      {filtered.map(item => (
        <ChangelogCard
          key={item.id}
          item={item}
          handleOpenLivePreview={handleOpenLivePreview}
          handleToggleActive={handleToggleActive}
          openEditForm={openEditForm}
          handleDelete={handleDelete}
        />
      ))}
    </div>
  )
}
