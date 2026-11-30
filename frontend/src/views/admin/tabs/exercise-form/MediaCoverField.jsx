import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'

// Cover / poster image: hidden file input, the direct-upload button and the URL + preview row.
export default function MediaCoverField({ img, setImg, imgFileRef, uploadingImg, handleUploadImageFile }) {
  return (
              <div style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}>
                <input
                  ref={imgFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  style={{ display: 'none' }}
                  onChange={handleUploadImageFile}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <label className="adm-field-label" style={{ margin: 0, fontWeight: 700 }}>
                    تصویر یا پوستر حرکت (Cover / Poster Image)
                  </label>
                  <button
                    type="button"
                    onClick={() => imgFileRef.current?.click()}
                    disabled={uploadingImg}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '7px 12px',
                      borderRadius: 9,
                      background: 'var(--acc)',
                      color: 'var(--on-acc)',
                      border: 'none',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: uploadingImg ? 'not-allowed' : 'pointer',
                      opacity: uploadingImg ? 0.7 : 1,
                    }}
                  >
                    <Icon name={uploadingImg ? 'hourglass' : 'image'} size={14} />
                    <span>{uploadingImg ? 'در حال آپلود...' : 'آپلود مستقیم فایل عکس'}</span>
                  </button>
                </div>

                <input
                  type="text"
                  dir="ltr"
                  placeholder="https://... یا پس از آپلود مستقیم به صورت خودکار پر می‌شود"
                  value={img}
                  onChange={e => setImg(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1.5px solid var(--sep)',
                    fontSize: 12.5,
                    color: 'var(--label)',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />

                {img && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1px solid var(--sep)',
                  }}>
                    <img
                      src={publicMediaUrl(img)}
                      alt="پیش‌نمایش پوستر"
                      style={{
                        width: 56,
                        height: 56,
                        objectFit: 'cover',
                        borderRadius: 8,
                        background: '#111',
                        border: '1px solid var(--sep)',
                      }}
                      onError={e => { e.target.style.display = 'none' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>تصویر انتخاب‌شده</div>
                      <div style={{ fontSize: 11, color: 'var(--label-3)', direction: 'ltr', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {img}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImg('')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: 6,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title="حذف تصویر"
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                )}
              </div>
  )
}
