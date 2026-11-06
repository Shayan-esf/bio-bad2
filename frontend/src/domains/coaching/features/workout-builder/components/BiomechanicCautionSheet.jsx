import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

export default function BiomechanicCautionSheet({ caution, traineeNotes, onAddCue, close }) {
  const isCritical = caution?.severity === 'critical'

  return (
    <SheetShell
      title="ملاحظه بیومکانیک"
      subtitle={caution?.exName}
      icon="alertTriangle"
      onClose={close}
      footer={
        <Button
          variant="primary"
          icon="check"
          onClick={() => {
            onAddCue()
            close()
          }}
        >
          تأیید مربی و افزودن نکته احتیاطی به حرکت
        </Button>
      }
    >
      <div className={`bcs-alert${isCritical ? ' is-critical' : ''}`}>
        <span className="bcs-alert__tag">
          <Icon name="alertTriangle" size={13} />
          <span>دسته‌بندی محدودیت</span>
        </span>
        <strong className="bcs-alert__label">{caution?.label}</strong>
        <p className="bcs-alert__cue">{caution?.cue}</p>
      </div>

      <div className="bcs-history">
        <div className="bcs-history__row">
          <span className="bcs-history__label">سوابق ثبت‌شده در پرونده</span>
          <span className="bcs-history__value">{traineeNotes?.injuries || 'ندارد'}</span>
        </div>
        <div className="bcs-history__row">
          <span className="bcs-history__label">پرهیزهای اعلامی مربی</span>
          <span className="bcs-history__value">{traineeNotes?.prohibitedExercises || 'ندارد'}</span>
        </div>
      </div>
    </SheetShell>
  )
}