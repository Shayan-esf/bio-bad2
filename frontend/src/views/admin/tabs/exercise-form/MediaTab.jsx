import { CustomSelect } from '../AdminExerciseFormBits.jsx'
import MediaCoverField from './MediaCoverField.jsx'
import MediaVideoField from './MediaVideoField.jsx'

// Tab 4: the numeric/load parameters plus the cover, video and reference-link fields.
export default function MediaTab({
  tempo,
  setTempo,
  rest,
  setRest,
  dbLoad,
  setDbLoad,
  img,
  setImg,
  gif,
  setGif,
  url,
  setUrl,
  imgFileRef,
  vidFileRef,
  uploadingImg,
  uploadingVid,
  handleUploadImageFile,
  handleUploadVideoFile,
}) {
  return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">ریتم و تمپو (Tempo)</label>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="3-0-1-0"
                    value={tempo}
                    onChange={e => setTempo(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label className="adm-field-label">استراحت پیش‌فرض (ثانیه)</label>
                  <input
                    type="number"
                    dir="ltr"
                    placeholder="60"
                    value={rest}
                    onChange={e => setRest(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label className="adm-field-label">معنای وزنه (Weight Meaning)</label>
                  <CustomSelect
                    value={dbLoad}
                    onChange={e => setDbLoad(e.target.value)}
                    options={[
                      { value: '', label: 'پیش‌فرض سیستم (استاندارد کاتالوگ)' },
                      { value: 'pair', label: 'دو دمبل (مجموع هر دو دست)' },
                      { value: 'single', label: 'تک دمبل (وزن یک دمبل)' },
                      { value: 'bar', label: 'هالتر و صفحات' },
                      { value: 'bw', label: 'وزن بدن' },
                    ]}
                  />
                </div>
              </div>

              {/* Cover / Image Upload Section */}
              <MediaCoverField
                img={img}
                setImg={setImg}
                imgFileRef={imgFileRef}
                uploadingImg={uploadingImg}
                handleUploadImageFile={handleUploadImageFile}
              />

              {/* Video / GIF Upload Section */}
              <MediaVideoField
                gif={gif}
                setGif={setGif}
                vidFileRef={vidFileRef}
                uploadingVid={uploadingVid}
                handleUploadVideoFile={handleUploadVideoFile}
              />

              <div>
                <label className="adm-field-label">لینک آموزشی مرجع (YouTube / Aparat / Guide Link)</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="https://youtube.com/watch?v=..."
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1.5px solid var(--sep)',
                    fontSize: 13,
                    color: 'var(--label)',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>
  )
}
