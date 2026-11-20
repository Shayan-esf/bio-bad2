import Icon from '@shared/ui/Icon.jsx'
import CoachGalleryManager from '@domains/coaching/features/profile/components/CoachGalleryManager.jsx'
import CoachCertificatesListManager from '@domains/coaching/features/profile/components/CoachCertificatesListManager.jsx'

export default function CoachMediaTab({ form }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        className="ce-card"
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          padding: 14,
          background: 'color-mix(in srgb, var(--acc) 5%, var(--surface))',
          borderColor: 'color-mix(in srgb, var(--acc) 18%, var(--sep))',
        }}
      >
        <span style={{ color: 'var(--acc)', marginTop: 1 }}>
          <Icon name="image" size={17} />
        </span>
        <p style={{ margin: 0, fontSize: 11, color: 'var(--label-2)', lineHeight: 1.9 }}>
          عکس‌های تمرین، سالن و شاگردان بیشترین بازدید را در صفحه مربی دارند. ۶ عکس اول به شکل بنتو و بقیه در آلبوم
          نمایش داده می‌شوند. آپلود مستقیم از دستگاه یا لینک اینترنتی هر دو پشتیبانی می‌شود.
        </p>
      </div>

      <CoachGalleryManager
        galleryPreview={form.galleryPreview}
        setGalleryText={form.setGalleryText}
        toast={form.toast}
      />

      <CoachCertificatesListManager
        certificatesPreview={form.certificatesPreview}
        setCertificatesText={form.setCertificatesText}
        toast={form.toast}
      />
    </div>
  )
}
