import React, { useState, useEffect } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import ExerciseFormShell from './exercise-form/ExerciseFormShell.jsx'
import BasicInfoTab from './exercise-form/BasicInfoTab.jsx'
import AnatomyTab from './exercise-form/AnatomyTab.jsx'
import InstructionsTab from './exercise-form/InstructionsTab.jsx'
import MediaTab from './exercise-form/MediaTab.jsx'
import ExerciseFormFooter from './exercise-form/ExerciseFormFooter.jsx'
import { useMediaUpload } from './exercise-form/useMediaUpload.js'
import {
  initialExerciseForm,
  slugExerciseId,
  validateExerciseForm,
  buildExercisePayload,
  nextExerciseTab,
  appendInstructionStep,
  removeInstructionStep,
  changeInstructionStep,
  toggleListValue,
} from './exercise-form/form-model.js'

export function ExerciseFormModal({ existing, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const [activeTab, setActiveTab] = useState('basic')
  const [saving, setSaving] = useState(false)

  // Starting values for every field; computed once, exactly like the per-field lazy initialisers.
  const [init] = useState(() => initialExerciseForm(existing))

  // Fields: Basic
  const [n, setN] = useState(init.n)
  const [nameFa, setNameFa] = useState(init.nameFa)
  const [id, setId] = useState(init.id)
  const [bp, setBp] = useState(init.bp)
  const [eq, setEq] = useState(init.eq)
  const [cat, setCat] = useState(init.cat)
  const [difficulty, setDifficulty] = useState(init.difficulty)

  // Fields: Anatomy
  const [tg, setTg] = useState(init.tg)
  const [primaries, setPrimaries] = useState(init.primaries)
  const [secondaries, setSecondaries] = useState(init.secondaries)

  // Fields: Instructions
  const [desc, setDesc] = useState(init.desc)
  const [instructions, setInstructions] = useState(init.instructions)
  const [cues, setCues] = useState(init.cues)
  const [mistakes, setMistakes] = useState(init.mistakes)

  // Fields: Parameters & Media
  const [tempo, setTempo] = useState(init.tempo)
  const [rest, setRest] = useState(init.rest)
  const [dbLoad, setDbLoad] = useState(init.dbLoad)
  const [img, setImg] = useState(init.img)
  const [gif, setGif] = useState(init.gif)
  const [url, setUrl] = useState(init.url)

  const { imgFileRef, vidFileRef, uploadingImg, uploadingVid, handleUploadImageFile, handleUploadVideoFile } =
    useMediaUpload({ name: n, toast, setImg, setGif })

  // Auto-generate ID if empty when English name changes
  useEffect(() => {
    if (!existing?.id && n.trim()) {
      setId(slugExerciseId(n))
    }
  }, [n, existing])

  // Step instruction helpers
  const handleAddStep = () => {
    setInstructions(appendInstructionStep)
  }
  const handleRemoveStep = idx => {
    setInstructions(removeInstructionStep(idx))
  }
  const handleStepChange = (idx, val) => {
    setInstructions(changeInstructionStep(idx, val))
  }

  // Toggle muscle selection
  const togglePrimary = m => {
    setPrimaries(toggleListValue(m))
  }
  const toggleSecondary = m => {
    setSecondaries(toggleListValue(m))
  }

  // Submit Handler
  const handleSubmit = async e => {
    e.preventDefault()
    const cleanN = n.trim()
    const cleanFa = nameFa.trim()

    const invalid = validateExerciseForm({ cleanN, cleanFa, bp, eq })
    if (invalid) {
      toast(invalid)
      setActiveTab('basic')
      return
    }

    const payload = buildExercisePayload({
      id,
      n,
      nameFa,
      bp,
      eq,
      cat,
      difficulty,
      tg,
      primaries,
      secondaries,
      desc,
      instructions,
      cues,
      mistakes,
      tempo,
      rest,
      dbLoad,
      img,
      gif,
      url,
    })

    try {
      setSaving(true)
      const res = await api('/api/admin/exercises', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      if (res?.ok) {
        toast(`حرکت «${cleanFa}» با موفقیت ذخیره شد`)
        onSaved && onSaved(res.exercise)
      } else {
        throw new Error(res?.error || 'خطا در ذخیره حرکت')
      }
    } catch (err) {
      toast(err.message || 'خطا در اتصال به سرور')
    } finally {
      setSaving(false)
    }
  }

  const handleNextTab = () => {
    setActiveTab(nextExerciseTab(activeTab))
  }

  return (
    <ExerciseFormShell existing={existing} activeTab={activeTab} onSelectTab={setActiveTab} onClose={onClose}>
      {/* Modal Scrollable Body */}
      <form onSubmit={handleSubmit} style={{ overflowY: 'auto', flex: 1, padding: '20px' }}>
        {/* TAB 1: BASIC INFO */}
        {activeTab === 'basic' && (
          <BasicInfoTab
            nameFa={nameFa}
            setNameFa={setNameFa}
            n={n}
            setN={setN}
            bp={bp}
            setBp={setBp}
            eq={eq}
            setEq={setEq}
            cat={cat}
            setCat={setCat}
            id={id}
            setId={setId}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
          />
        )}

        {/* TAB 2: ANATOMY & MUSCLES */}
        {activeTab === 'anatomy' && (
          <AnatomyTab
            tg={tg}
            setTg={setTg}
            primaries={primaries}
            setPrimaries={setPrimaries}
            secondaries={secondaries}
            togglePrimary={togglePrimary}
            toggleSecondary={toggleSecondary}
          />
        )}

        {/* TAB 3: INSTRUCTIONS & COACHING */}
        {activeTab === 'instructions' && (
          <InstructionsTab
            desc={desc}
            setDesc={setDesc}
            instructions={instructions}
            handleAddStep={handleAddStep}
            handleStepChange={handleStepChange}
            handleRemoveStep={handleRemoveStep}
            cues={cues}
            setCues={setCues}
            mistakes={mistakes}
            setMistakes={setMistakes}
          />
        )}

        {/* TAB 4: PARAMETERS & MEDIA */}
        {activeTab === 'media' && (
          <MediaTab
            tempo={tempo}
            setTempo={setTempo}
            rest={rest}
            setRest={setRest}
            dbLoad={dbLoad}
            setDbLoad={setDbLoad}
            img={img}
            setImg={setImg}
            gif={gif}
            setGif={setGif}
            url={url}
            setUrl={setUrl}
            imgFileRef={imgFileRef}
            vidFileRef={vidFileRef}
            uploadingImg={uploadingImg}
            uploadingVid={uploadingVid}
            handleUploadImageFile={handleUploadImageFile}
            handleUploadVideoFile={handleUploadVideoFile}
          />
        )}

        {/* Footer Submit Buttons */}
        <ExerciseFormFooter
          activeTab={activeTab}
          saving={saving}
          existing={existing}
          onClose={onClose}
          onNext={handleNextTab}
        />
      </form>
    </ExerciseFormShell>
  )
}
