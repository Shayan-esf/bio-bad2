import React from 'react'
import { useAuthMethodsConfig } from './auth-methods/useAuthMethodsConfig.js'
import AuthMethodsHeader from './auth-methods/AuthMethodsHeader.jsx'
import PasskeysCard from './auth-methods/PasskeysCard.jsx'
import PasswordCard from './auth-methods/PasswordCard.jsx'
import DeviceLinkCard from './auth-methods/DeviceLinkCard.jsx'
import MagicLinkCard from './auth-methods/MagicLinkCard.jsx'
import SmsOtpCard from './auth-methods/SmsOtpCard.jsx'
import InviteOnlyCard from './auth-methods/InviteOnlyCard.jsx'
import GuestModeCard from './auth-methods/GuestModeCard.jsx'

export default function AdminAuthMethodsTab() {
  const { config, saving, handleToggle, handleFieldChange, handleSave, activeCount } = useAuthMethodsConfig()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. Header Card */}
      <AuthMethodsHeader activeCount={activeCount} saving={saving} handleSave={handleSave} />

      {/* 2. Authentication Methods Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {/* Passkeys (WebAuthn) Card */}
        <PasskeysCard config={config} handleToggle={handleToggle} handleFieldChange={handleFieldChange} />

        {/* Traditional Password Login Card */}
        <PasswordCard config={config} handleToggle={handleToggle} handleFieldChange={handleFieldChange} />

        {/* Device Linking & QR Code Card */}
        <DeviceLinkCard config={config} handleToggle={handleToggle} handleFieldChange={handleFieldChange} />

        {/* Magic Link Email Card */}
        <MagicLinkCard config={config} handleToggle={handleToggle} handleFieldChange={handleFieldChange} />

        {/* SMS OTP Verification Card */}
        <SmsOtpCard config={config} handleToggle={handleToggle} handleFieldChange={handleFieldChange} />

        {/* Invite-Only Registration Policy Card */}
        <InviteOnlyCard config={config} handleToggle={handleToggle} />

        {/* Guest Mode Card */}
        <GuestModeCard config={config} handleToggle={handleToggle} />
      </div>
    </div>
  )
}