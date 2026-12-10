import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@shared/ui'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  getGuidedProgramCollection,
  groupGuidedPrograms,
  ProgramVisualCard,
  ProgramPreviewDialog,
} from '@domains/today/index.js'

/**
 * Full-page program catalog for non-gym guided collections:
 * - `/home-programs` ("کششی و تمرین در خانه")
 * - `/pain-relief` ("تسکین درد")
 */
export default function GuidedProgramsView({ collectionId = 'home-stretch' }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedProgram, setSelectedProgram] = useState(null)

  const collection = useMemo(() => getGuidedProgramCollection(collectionId), [collectionId])
  const { hero, sections } = useMemo(
    () => groupGuidedPrograms(collection.programs),
    [collection.programs]
  )

  return (
    <div className="narrow pb-28" dir="rtl">
      <PageHeader
        title={isFa ? collection.titleFa : collection.titleEn}
        subtitle={isFa ? collection.subtitleFa : collection.subtitleEn}
        icon={collection.headerIcon}
        iconColor={collection.headerTone}
        iconSize="lg"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
      />

      {/* Top Hero / Highlight Program Cards */}
      {hero.length > 0 && (
        <div className="mb-6 flex flex-col gap-3.5">
          {hero.map(program => (
            <ProgramVisualCard
              key={program.id}
              program={program}
              onSelect={setSelectedProgram}
            />
          ))}
        </div>
      )}

      {/* Body-area / Category Grouped Program Sections */}
      <div className="flex flex-col gap-6">
        {sections.map(section => (
          <section key={section.title} aria-label={section.title}>
            <h2 className="mb-3 mt-0 px-1 text-[14px] font-extrabold text-[var(--label-2)]">
              {section.title}
            </h2>
            <div className="flex flex-col gap-3.5">
              {section.items.map(program => (
                <ProgramVisualCard
                  key={program.id}
                  program={program}
                  onSelect={setSelectedProgram}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <ProgramPreviewDialog
        program={selectedProgram}
        onClose={() => setSelectedProgram(null)}
      />
    </div>
  )
}
