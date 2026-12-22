import { Row, SelectRow } from '@shared/ui/controls.jsx'
import './settings-illustration.css'

export default function SettingsIllustration({ name, size = 40 }) {
  return (
    <img
      className="settings-illustration"
      src={`${import.meta.env.BASE_URL}img/settings-3d/${name}.webp`}
      alt=""
      width={size}
      height={size}
      decoding="async"
    />
  )
}

export function SettingsIllustratedRow({ illustration, accessory = 'chevron', ...props }) {
  return (
    <Row
      {...props}
      iconNode={<SettingsIllustration name={illustration} />}
      accessory={accessory}
      className="sp-root-row"
    />
  )
}

export function SettingsOptionRow({ illustration, ...props }) {
  return <Row {...props} iconNode={illustration && <SettingsIllustration name={illustration} size={34} />} />
}

export function SettingsOptionSelectRow({ illustration, ...props }) {
  return <SelectRow {...props} iconNode={illustration && <SettingsIllustration name={illustration} size={34} />} />
}
