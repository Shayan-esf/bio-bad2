import { useEffect, useId, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n-core.js'
import { AVATAR_CHARACTERS, avatarArtworkUrl, getAvatarCharacter, PhotoCropModal } from '../lib/avatar-bank.jsx'
import './avatar-picker.css'

const CATEGORIES = {
  all: ['همه', 'All'],
  iranian_epic: ['اساطیر ایران', 'Iranian mythology'],
  beast: ['حیوانات و نمادها', 'Animals & mascots'],
  feminine: ['زنانه', 'Women'],
  speed: ['سرعت', 'Speed'],
  combat: ['رزمی', 'Combat'],
  mind_body: ['ذهن و بدن', 'Mind & body'],
}
const MAX_PHOTO_BYTES = 20 * 1024 * 1024

function isInCategory(character, category) {
  if (category === 'feminine') return character.feminine
  if (category === 'beast') return character.category === 'beast' || character.symbolic
  return character.category === category
}

const GALLERY_SECTIONS = [
  {
    id: 'iranian_epic',
    titles: CATEGORIES.iranian_epic,
    characters: AVATAR_CHARACTERS.filter(character => character.category === 'iranian_epic'),
  },
  {
    id: 'beast',
    titles: CATEGORIES.beast,
    characters: AVATAR_CHARACTERS.filter(character => character.category !== 'iranian_epic' && isInCategory(character, 'beast')),
  },
  {
    id: 'athletes',
    titles: ['ورزشی', 'Athletes'],
    characters: AVATAR_CHARACTERS.filter(character => character.category !== 'iranian_epic' && !isInCategory(character, 'beast')),
  },
]
const GALLERY_CHARACTERS = GALLERY_SECTIONS.flatMap(section => section.characters)

export default function AvatarPickerSheet({ selectedId, currentPhoto, onSelect, onSelectPhoto, onRemovePhoto, close, isFa = true }) {
  const [pickedId, setPickedId] = useState(() => currentPhoto ? null : getAvatarCharacter(selectedId).id)
  const [category, setCategory] = useState('all')
  const [photoRemoved, setPhotoRemoved] = useState(false)
  const [cropSrc, setCropSrc] = useState(null)
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const fileInput = useRef(null)
  const readerRef = useRef(null)
  const closeButton = useRef(null)
  const uploadButton = useRef(null)
  const titleId = useId()
  const galleryId = useId()

  const photo = !photoRemoved && currentPhoto
  const showPhoto = photo && !pickedId
  const current = getAvatarCharacter(selectedId)
  const picked = AVATAR_CHARACTERS.find(character => character.id === pickedId)
  const preview = picked || current
  const sections = category === 'all'
    ? GALLERY_SECTIONS
    : [{ id: category, characters: GALLERY_CHARACTERS.filter(character => isInCategory(character, category)) }]
  const title = isFa ? 'آواتار پروفایل' : 'Profile avatar'
  const previewName = showPhoto ? (isFa ? 'عکس شخصی' : 'Profile photo') : isFa ? preview.nameFa : preview.titleEn

  useEffect(() => {
    const opener = document.activeElement
    closeButton.current?.focus({ preventScroll: true })
    return () => {
      const reader = readerRef.current
      if (reader) {
        reader.onloadend = null
        reader.abort()
      }
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  function handleKeyDown(event) {
    if (event.key === 'Escape' && !cropSrc) {
      event.stopPropagation()
      close()
    }
    if (event.key !== 'Tab' || cropSrc) return
    const buttons = event.currentTarget.querySelectorAll('button:not(:disabled)')
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (event.shiftKey && event.target === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  function handlePhotoUpload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError(t('Choose an image file (JPG or PNG).'))
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError(t('The photo must be under 20 MB.'))
      return
    }
    setError('')
    setReading(true)
    const reader = new FileReader()
    readerRef.current = reader
    reader.onload = () => setCropSrc(reader.result)
    reader.onerror = () => setError(t('Could not read that photo. Try again.'))
    reader.onloadend = () => {
      readerRef.current = null
      setReading(false)
    }
    reader.readAsDataURL(file)
  }

  function removePhoto() {
    if (onRemovePhoto) onRemovePhoto()
    else onSelectPhoto('')
    setPhotoRemoved(true)
    setError('')
  }

  function confirmCharacter() {
    if (!picked) return
    onSelect(picked.id)
    close()
  }

  return (
    <>
      <section className="avatar-picker" role="dialog" aria-modal="true" aria-labelledby={titleId} dir={isFa ? 'rtl' : 'ltr'}
        lang={isFa ? 'fa' : 'en'} inert={Boolean(cropSrc)} onKeyDown={handleKeyDown}>
        <header className="avatar-picker-header">
          <div className="avatar-picker-width">
            <h1 id={titleId}>{title}</h1>
            <button ref={closeButton} className="avatar-picker-close" type="button" onClick={close} aria-label={isFa ? 'بستن' : 'Close'}>
              <Icon name="xmark" size={19} />
            </button>
          </div>
        </header>

        <div className="avatar-picker-scroll">
          <div className="avatar-picker-width avatar-picker-layout">
            <div className="avatar-picker-preview-panel">
              <div className="avatar-picker-preview" style={{ '--avatar-tone': showPhoto ? '#38bdf8' : preview.accent }}>
                <div className="avatar-picker-preview-art">
                  <img src={showPhoto ? photo : avatarArtworkUrl(preview.id)} alt="" data-photo={showPhoto ? '' : undefined} />
                </div>
                <div className="avatar-picker-preview-details" aria-live="polite">
                  <span>{isFa ? 'پیش‌نمایش' : 'Preview'}</span>
                  <h2>{previewName}</h2>
                  {isFa && !showPhoto && <p>{preview.categoryFa}</p>}
                </div>
              </div>
              {onSelectPhoto && (
                <div className="avatar-picker-photo">
                  <input ref={fileInput} type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                  <button ref={uploadButton} className="avatar-picker-upload" type="button" disabled={reading} onClick={() => fileInput.current.click()}>
                    <span className="avatar-picker-camera"><Icon name="camera" size={22} /></span>
                    <span className="avatar-picker-upload-copy">
                      <strong>{isFa ? (photo ? 'تغییر عکس' : 'افزودن عکس شخصی') : (photo ? 'Change photo' : 'Add a photo')}</strong>
                      <small>{isFa ? 'انتخاب از گالری تا ۲۰ مگابایت' : 'Choose an image up to 20 MB'}</small>
                    </span>
                    <span className="avatar-picker-upload-cta" aria-hidden="true">
                      {isFa ? (photo ? 'تغییر' : 'انتخاب') : (photo ? 'Edit' : 'Upload')}
                    </span>
                  </button>
                  {photo && <button className="avatar-picker-remove" type="button" onClick={removePhoto}>{isFa ? 'حذف عکس' : 'Remove photo'}</button>}
                </div>
              )}
              {error && <p className="avatar-picker-error" role="alert">{error}</p>}
            </div>

            <div className="avatar-picker-gallery" aria-labelledby={galleryId}>
              <h2 id={galleryId}>{isFa ? 'مجموعهٔ آواتارها' : 'Avatar collection'}</h2>
              <div className="avatar-picker-filters" role="group" aria-label={isFa ? 'دسته‌بندی کاراکترها' : 'Character categories'}>
                {Object.entries(CATEGORIES).map(([id, labels]) => (
                  <button type="button" key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{labels[isFa ? 0 : 1]}</button>
                ))}
              </div>
              {sections.map(section => (
                <section className="avatar-picker-collection" key={section.id}>
                  {section.titles && <h3>{section.titles[isFa ? 0 : 1]}</h3>}
                  <div className="avatar-picker-grid">
                    {section.characters.map(character => (
                      <button key={character.id} type="button" className="avatar-picker-card" aria-pressed={character.id === pickedId}
                        style={{ '--avatar-tone': character.accent }} onClick={() => setPickedId(character.id)}>
                        <span className="avatar-picker-card-art">
                          <img src={avatarArtworkUrl(character.id)} alt="" width="240" height="240" decoding="async" />
                          {character.id === pickedId && <span className="avatar-picker-check"><Icon name="check" size={13} /></span>}
                        </span>
                        <span className="avatar-picker-card-name">{isFa ? character.nameFa : character.titleEn}</span>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>

        <footer className="avatar-picker-footer">
          <div className="avatar-picker-width">
            <button type="button" className="avatar-picker-save" disabled={!picked} onClick={confirmCharacter}>
              <Icon name="check" size={19} />
              {isFa ? 'ثبت آواتار' : 'Save avatar'}
            </button>
          </div>
        </footer>
      </section>
      {cropSrc && <PhotoCropModal src={cropSrc} isFa={isFa}
        onCancel={() => {
          setCropSrc(null)
          requestAnimationFrame(() => uploadButton.current?.focus())
        }}
        onConfirm={dataUrl => {
          onSelectPhoto(dataUrl)
          close()
        }}
      />}
    </>
  )
}
