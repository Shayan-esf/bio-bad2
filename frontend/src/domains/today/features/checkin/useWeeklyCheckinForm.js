import { useState, useMemo, useEffect } from 'react'
import { submitCheckin, fetchCheckins } from '../../lib/checkin-api.js'
import { JOINT_AREAS } from './checkin-constants.js'

export function useWeeklyCheckinForm({
  S,
  user,
  coachName = 'استاد امینی',
  coachId = '',
  existingCheckin = null,
  onCheckinSuccess,
}) {
  const [currentCheckin, setCurrentCheckin] = useState(existingCheckin)
  const [directive, setDirective] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState(null)

  // Mode: 'overview' (اطلاع‌رسانی وضعیت و ابلاغیه) | 'quick_action' (اقدامات کوتاه و ثبت سریع)
  const [activeTab, setActiveTab] = useState(
    existingCheckin && (existingCheckin.status === 'pending_review' || existingCheckin.status === 'reviewed')
      ? 'overview'
      : 'quick_action'
  )

  // Load directive and checkins
  useEffect(() => {
    let unmounted = false
    const load = async () => {
      const res = await fetchCheckins()
      if (!unmounted && res.ok) {
        if (res.directive) setDirective(res.directive)
        if (Array.isArray(res.checkins) && res.checkins.length > 0 && !currentCheckin) {
          setCurrentCheckin(res.checkins[0])
        }
      }
    }
    load()
    return () => { unmounted = true }
  }, [])

  // Biometrics & inputs
  const defaultWeight = useMemo(() => {
    if (Array.isArray(S?.bodyweight) && S.bodyweight.length > 0) {
      return S.bodyweight[0]?.w || 80
    }
    return S?.profile?.weightKg || 80
  }, [S?.bodyweight, S?.profile?.weightKg])

  const [weight, setWeight] = useState(Number(defaultWeight))
  const [energyLevel, setEnergyLevel] = useState(4) // 5: عالی, 4: خوب, 2: خسته
  const [hasJointPain, setHasJointPain] = useState(false)
  const [selectedJoints, setSelectedJoints] = useState([])
  const [jointNote, setJointNote] = useState('')
  const [traineeNote, setTraineeNote] = useState('')
  const [photos, setPhotos] = useState({
    front: null,
    back: null,
    left: null,
    right: null,
  })

  // Photo upload handler
  const handlePhotoUpload = (angleKey, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPhotos(prev => ({ ...prev, [angleKey]: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = (angleKey, e) => {
    e.stopPropagation()
    setPhotos(prev => ({ ...prev, [angleKey]: null }))
  }

  const toggleJoint = id => {
    setSelectedJoints(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const addQuickTag = tag => {
    if (traineeNote.includes(tag)) return
    setTraineeNote(prev => (prev ? `${prev} • ${tag}` : tag))
  }

  // Submit check-in
  const handleSubmit = async () => {
    setIsSubmitting(true)
    const formattedJoints = hasJointPain
      ? selectedJoints.map(id => {
          const areaObj = JOINT_AREAS.find(j => j.id === id)
          return {
            area: id,
            areaName: areaObj?.name || id,
            severity: 'moderate',
            notes: jointNote.trim(),
          }
        })
      : []

    const payload = {
      coachId: coachId || S?.profile?.dedicatedCoachId || '',
      coachName: coachName || S?.profile?.dedicatedCoachName || 'استاد امینی',
      userName: user?.name || S?.profile?.name || 'ورزشکار',
      fastingWeightKg: Number(weight) || defaultWeight,
      avgSleepHours: 7.5,
      sleepQuality: energyLevel >= 4 ? 'good' : 'fair',
      energyLevel,
      stressLevel: 2,
      dietAdherencePct: 92,
      workoutAdherencePct: 95,
      jointPain: formattedJoints,
      photos,
      traineeNotes: traineeNote.trim(),
      tasksCompleted: ['t_metrics', 't_photos', 't_sleep'],
      submittedAt: new Date().toISOString(),
    }

    try {
      const res = await submitCheckin(payload)
      setIsSubmitting(false)
      if (res.ok) {
        setSuccessMessage('ارزیابی هفتگی با موفقیت برای مربی ارسال شد.')
        setCurrentCheckin(res.checkin)
        onCheckinSuccess?.(res.checkin)
        setTimeout(() => {
          setActiveTab('overview')
          setSuccessMessage(null)
        }, 1500)
      } else {
        alert(`خطا در ثبت: ${res.error || 'عدم دسترسی'}`)
      }
    } catch (err) {
      setIsSubmitting(false)
      alert(`خطا در ارتباط با سرور: ${err.message}`)
    }
  }

  return {
    currentCheckin, directive, isSubmitting, successMessage,
    activeTab, setActiveTab,
    weight, setWeight,
    energyLevel, setEnergyLevel,
    hasJointPain, setHasJointPain,
    selectedJoints, jointNote, setJointNote,
    traineeNote, setTraineeNote,
    photos,
    handlePhotoUpload, removePhoto, toggleJoint, addQuickTag, handleSubmit,
  }
}