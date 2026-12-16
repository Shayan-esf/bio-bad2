// Settings → Widgets & Shortcuts page (BioPad Ever Health Design System).
import React, { useEffect, useMemo, useState } from 'react'
import { Section, Row, Switch } from '@shared/ui/controls.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { useUI } from '@store/ui/useUI.js'
import { MOBILE } from '@app/lib/mobile.js'
import { WIDGET_CATALOG, buildWidgetSnapshot, fmtWidgetNum } from '../lib/widget-snapshot.js'
import { canPinWidgets, pinHomeWidget, syncHomeWidgets } from '../platform/widgets-bridge.js'
import WidgetShowcase from './WidgetShowcase.jsx'
import QuickTilesSheet from './QuickTilesSheet.jsx'

export default function SettingsWidgetsPage({ S, update, android, toast }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [pinSupported, setPinSupported] = useState(false)
  const snap = useMemo(() => buildWidgetSnapshot(S), [S])

  const { glass, opacity } = snap.appearance

  useEffect(() => {
    if (!MOBILE || !android) return
    canPinWidgets().then(setPinSupported).catch(() => setPinSupported(false))
  }, [android])

  const onStyleChange = enabled => {
    const widgetStyle = enabled ? 'pixel' : 'classic'
    update(s => { s.widgetStyle = widgetStyle })
    if (MOBILE) syncHomeWidgets({ ...S, widgetStyle }).catch(() => {})
  }

  const onToggleGlass = v => {
    update(s => { s.widgetGlass = v })
    if (MOBILE) syncHomeWidgets({ ...S, widgetGlass: v }).catch(() => {})
  }

  const onOpacityChange = val => {
    const num = Math.max(0.65, Math.min(1, Number(val)))
    update(s => { s.widgetOpacity = num })
    if (MOBILE) syncHomeWidgets({ ...S, widgetOpacity: num }).catch(() => {})
  }

  const onPin = async widget => {
    if (!MOBILE || !android) {
      toast?.(isFa
        ? 'در صفحه اصلی گوشی انگشت خود را نگه دارید، بخش Widgets را باز کنید و ویجت «بیوپاد» را اضافه کنید.'
        : 'Long-press your Home Screen, open Widgets, and add BioPad.')
      return
    }
    const res = await pinHomeWidget(widget.id)
    if (res.ok) {
      toast?.(isFa ? `درخواست افزودن «${widget.titleFa}» ارسال شد.` : `Pin request sent for ${widget.titleEn}.`)
    } else {
      toast?.(isFa
        ? 'لانچر گوشی پین مستقیم را پشتیبانی نمی‌کند؛ از منوی ویجت‌های صفحه اصلی اضافه کنید.'
        : 'Your launcher does not support direct pinning; add it from the Home Screen widget picker.')
    }
  }

  const openQuickTiles = () => {
    useUI.getState().openSheet(close => <QuickTilesSheet toast={toast} close={close} />)
  }

  return (
    <div className="space-y-4">
      <WidgetShowcase snap={snap} onPin={onPin} isFa={isFa} />

      <Section
        title={isFa ? 'ظاهر ویجت‌ها' : 'Widget appearance'}
        footer={isFa
          ? 'تغییرات بلافاصله روی تمام ویجت‌های فعال بیوپاد در صفحه اصلی اعمال می‌شود.'
          : 'Changes apply immediately to all active BioPad Home Screen widgets.'}
      >
        <Row
          icon="grid"
          iconTint="#155dfc"
          title={isFa ? 'پیکسل سفید' : 'White pixels'}
          subtitle={isFa ? 'طرح مینیمال برای پنج ویجت روزانه' : 'Minimal style for the five daily widgets'}
        >
          <Switch checked={snap.appearance.style === 'pixel'} onChange={onStyleChange} aria-label={isFa ? 'پیکسل سفید' : 'White pixels'} />
        </Row>
        <Row
          icon="sparkles"
          iconTint="#155dfc"
          title={isFa ? 'حالت شیشه‌ای (Glass)' : 'Glass mode'}
          subtitle={isFa ? 'پس‌زمینهٔ نیمه‌شفاف هماهنگ با تصویر زمینه گوشی' : 'Translucent card surface blending with wallpaper'}
        >
          <Switch checked={glass} onChange={onToggleGlass} aria-label={isFa ? 'حالت شیشه‌ای ویجت‌ها' : 'Widget glass mode'} />
        </Row>

        {glass && (
          <div className="px-4 py-3">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#0a090a] dark:text-slate-200">
              <span>{isFa ? 'کدری پس‌زمینه' : 'Background opacity'}</span>
              <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[11px] font-bold text-[#155dfc] dark:bg-blue-950 dark:text-blue-300">
                {fmtWidgetNum(Math.round(opacity * 100), isFa)}٪
              </span>
            </div>
            <input
              type="range"
              min="0.65"
              max="1"
              step="0.05"
              value={opacity}
              onChange={e => onOpacityChange(e.target.value)}
              className="w-full accent-[#155dfc]"
              aria-label={isFa ? 'کدری پس‌زمینه ویجت' : 'Widget opacity'}
            />
          </div>
        )}
      </Section>

      <Section
        title={isFa ? 'ویجت‌های صفحه اصلی' : 'Home Screen Widgets'}
        footer={pinSupported
          ? (isFa ? 'برای افزودن مستقیم به صفحه اصلی روی هر ویجت ضربه بزنید.' : 'Tap any widget to pin it directly to your Home Screen.')
          : (isFa ? 'در iOS و برخی لانچرهای اندروید، از بخش Widgets صفحه اصلی گوشی ویجت بیوپاد را انتخاب کنید.' : 'On iOS and some launchers, add BioPad from the Home Screen widget gallery.')}
      >
        {WIDGET_CATALOG.filter(w => ['today', 'kcal', 'fasting', 'meals', 'water'].includes(w.id)).map(w => (
          <Row
            key={w.id}
            icon={w.id === 'water' ? 'drop' : w.id === 'protein' ? 'bolt' : w.id === 'kcal' ? 'flame' : 'calendar'}
            iconTint="#155dfc"
            title={isFa ? w.titleFa : w.titleEn}
            subtitle={isFa ? w.subtitleFa : w.subtitleEn}
            value={w.size}
            accessory="chevron"
            onClick={() => onPin(w)}
          />
        ))}
      </Section>

      <Section
        title={isFa ? 'میانبرها و پنل دسترسی سریع' : 'Shortcuts & Quick Settings'}
        footer={isFa
          ? 'با لمس طولانی آیکون بیوپاد روی گوشی نیز به «شروع تمرین»، «ثبت آب» و «کارت باشگاه» دسترسی سریع دارید.'
          : 'Long-press the BioPad app icon for instant Start Workout, Log Water, and Gym Pass shortcuts.'}
      >
        <Row
          icon="grid"
          iconTint="#7131f5"
          title={isFa ? 'کاشی‌های پنل اعلان (Quick Settings)' : 'Quick Settings Tiles'}
          subtitle={isFa ? 'افزودن کاشی تمرین امروز و کارت باشگاه به نوار اعلان' : 'Add Today & Gym Pass tiles to the notification shade'}
          accessory="chevron"
          onClick={openQuickTiles}
        />
      </Section>
    </div>
  )
}
