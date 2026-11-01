// The two upload widgets (cover image, loop video/GIF) share one flow: pick a file, base64 it,
// POST it to the admin media endpoint and write the returned URL back into the form field. The
// refs and the in-flight flags belong to that flow, so they live here and not in the orchestrator.

import { useRef, useState } from 'react'
import { fileToBase64 } from '@shared/lib/files.js'
import { api } from '@shared/api/api.js'

export function useMediaUpload({ name, toast, setImg, setGif }) {
  const [uploadingImg, setUploadingImg] = useState(false)
  const [uploadingVid, setUploadingVid] = useState(false)
  const imgFileRef = useRef(null)
  const vidFileRef = useRef(null)

  const handleUploadImageFile = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploadingImg(true)
      const dataUri = await fileToBase64(file)
      const res = await api('/api/admin/media/upload', {
        method: 'POST',
        body: JSON.stringify({ name: (name || 'exercise_img').trim(), data: dataUri }),
      })
      if (res?.url) {
        setImg(res.url)
        toast('تصویر با موفقیت روی سرور ذخیره شد')
      }
    } catch (err) {
      toast(err.message || 'خطا در آپلود تصویر')
    } finally {
      setUploadingImg(false)
      e.target.value = ''
    }
  }

  const handleUploadVideoFile = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 50 * 1024 * 1024) {
      toast('حجم فایل نباید بیش از ۵۰ مگابایت باشد')
      return
    }
    try {
      setUploadingVid(true)
      const dataUri = await fileToBase64(file)
      const res = await api('/api/admin/media/upload', {
        method: 'POST',
        body: JSON.stringify({ name: (name || 'exercise_vid').trim(), data: dataUri }),
      })
      if (res?.url) {
        setGif(res.url)
        toast('ویدیو / گیف با موفقیت روی سرور ذخیره شد')
      }
    } catch (err) {
      toast(err.message || 'خطا در آپلود ویدیو')
    } finally {
      setUploadingVid(false)
      e.target.value = ''
    }
  }

  return { imgFileRef, vidFileRef, uploadingImg, uploadingVid, handleUploadImageFile, handleUploadVideoFile }
}
