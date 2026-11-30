import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'
import { isVideoSrc } from '@domains/exercises/lib/exercises.js'

// Video / loop-GIF field: hidden file input, the direct-upload button, the URL and its preview.
export default function MediaVideoField({ gif, setGif, vidFileRef, uploadingVid, handleUploadVideoFile }) {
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
                  ref={vidFileRef}
                  type="file"
                  accept="video/mp4,video/webm,image/gif"
                  style={{ display: 'none' }}
                  onChange={handleUploadVideoFile}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <label className="adm-field-label" style={{ margin: 0, fontWeight: 700 }}>
                    ویدیو یا انیمیشن MP4 (Video / MP4 Animation)
                  </label>
                  <button
                    type="button"
                    onClick={() => vidFileRef.current?.click()}
                    disabled={uploadingVid}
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
                      cursor: uploadingVid ? 'not-allowed' : 'pointer',
                      opacity: uploadingVid ? 0.7 : 1,
                    }}
                  >
                    <Icon name={uploadingVid ? 'hourglass' : 'play'} size={14} />
                    <span>{uploadingVid ? 'در حال آپلود ویدیو...' : 'آپلود مستقیم ویدیو MP4 / گیف'}</span>
                  </button>
                </div>

                <input
                  type="text"
                  dir="ltr"
                  placeholder="https://... یا پس از آپلود مستقیم به صورت خودکار پر می‌شود"
                  value={gif}
                  onChange={e => setGif(e.target.value)}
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

                {gif && (
                  <div style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1px solid var(--sep)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>پیش‌نمایش پخش ویدیو:</span>
                      <button
                        type="button"
                        onClick={() => setGif('')}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11.5,
                          fontWeight: 600,
                        }}
                      >
                        <Icon name="trash" size={13} />
                        <span>حذف ویدیو</span>
                      </button>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'center',
                      background: '#000',
                      borderRadius: 8,
                      overflow: 'hidden',
                      maxHeight: 200,
                    }}>
                      {isVideoSrc(gif) ? (
                        <video
                          src={publicMediaUrl(gif)}
                          autoPlay
                          loop
                          muted
                          playsInline
                          controls
                          style={{ maxHeight: 200, maxWidth: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <img
                          src={publicMediaUrl(gif)}
                          alt="پیش‌نمایش ویدیو/گیف"
                          style={{ maxHeight: 200, maxWidth: '100%', objectFit: 'contain' }}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
  )
}
