import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AccountIdentitySection({
  fullName,
  setFullName,
  phone,
  setPhone,
  email,
  setEmail,
  birthDate,
  setBirthDate,
  gender,
  setGender,
  country,
  setCountry,
  city,
  setCity,
  mascotName,
  setMascotName,
  mascotColor,
  setMascotColor,
  isFa = true,
  onFieldChange,
}) {
  return (
    <div>
      <div className="text-[11.5px] font-extrabold text-[var(--label-3)] mb-2 px-1">
        {isFa ? 'اطلاعات هویتی و همراه هوشمند' : 'Identity & Companion'}
      </div>
      <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
        {/* Full Name */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="person" style={{ fontSize: 16, color: '#0284C7' }} />
            <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'نام و نام خانوادگی' : 'Full Name'}</span>
          </div>
          <input
            type="text"
            value={fullName}
            onChange={e => {
              setFullName(e.target.value)
              onFieldChange('fullName', e.target.value)
            }}
            placeholder={isFa ? 'نام شما' : 'Your Name'}
            className="text-end text-[12.5px] font-bold text-[var(--label)] bg-transparent border-0 focus:outline-none max-w-[170px]"
          />
        </div>

        {/* Phone */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="phone" style={{ fontSize: 16, color: '#0284C7' }} />
            <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'شماره همراه' : 'Phone'}</span>
          </div>
          <input
            type="text"
            value={phone}
            onChange={e => {
              setPhone(e.target.value)
              onFieldChange('phone', e.target.value)
            }}
            dir="ltr"
            placeholder="0912..."
            className="text-end text-[12.5px] font-mono font-bold text-[var(--label)] bg-transparent border-0 focus:outline-none max-w-[150px]"
          />
        </div>

        {/* Email */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="mail" style={{ fontSize: 16, color: '#0284C7' }} />
            <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'ایمیل' : 'Email'}</span>
          </div>
          <input
            type="email"
            value={email}
            onChange={e => {
              setEmail(e.target.value)
              onFieldChange('email', e.target.value)
            }}
            dir="ltr"
            placeholder="user@example.com"
            className="text-end text-[12px] font-mono font-bold text-[var(--label)] bg-transparent border-0 focus:outline-none max-w-[170px]"
          />
        </div>

        {/* Birth Date */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="calendar" style={{ fontSize: 16, color: '#0284C7' }} />
            <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'تاریخ تولد (شمسی)' : 'Birth Date'}</span>
          </div>
          <input
            type="text"
            value={birthDate}
            onChange={e => {
              setBirthDate(e.target.value)
              onFieldChange('birthDate', e.target.value)
            }}
            placeholder="1375/01/01"
            className="text-end text-[12.5px] font-mono font-bold text-[var(--label)] bg-transparent border-0 focus:outline-none max-w-[130px]"
          />
        </div>

        {/* Gender */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="figureStrength" style={{ fontSize: 16, color: '#0284C7' }} />
            <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'جنسیت' : 'Gender'}</span>
          </div>
          <div className="flex items-center gap-1 bg-[var(--surface-2)] p-0.5 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setGender('male')
                onFieldChange('gender', 'male')
              }}
              className={`px-3 py-1 rounded-lg text-[11.5px] font-extrabold transition-all cursor-pointer ${
                gender === 'male' ? 'bg-[#0284C7] text-white shadow-sm' : 'text-[var(--label-2)]'
              }`}
            >
              {isFa ? 'آقا' : 'Male'}
            </button>
            <button
              type="button"
              onClick={() => {
                setGender('female')
                onFieldChange('gender', 'female')
              }}
              className={`px-3 py-1 rounded-lg text-[11.5px] font-extrabold transition-all cursor-pointer ${
                gender === 'female' ? 'bg-[#0284C7] text-white shadow-sm' : 'text-[var(--label-2)]'
              }`}
            >
              {isFa ? 'خانم' : 'Female'}
            </button>
          </div>
        </div>

        {/* Country & City */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="globe" style={{ fontSize: 16, color: '#0284C7' }} />
            <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'کشور و شهر' : 'Country & City'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={city}
              onChange={e => {
                setCity(e.target.value)
                onFieldChange('city', e.target.value)
              }}
              placeholder={isFa ? 'شهر' : 'City'}
              className="text-end text-[12px] font-bold text-[var(--label)] bg-[var(--surface-2)] px-2 py-1 rounded-lg border-0 focus:outline-none max-w-[90px]"
            />
            <span className="text-[11px] text-[var(--label-3)]">/</span>
            <input
              type="text"
              value={country}
              onChange={e => {
                setCountry(e.target.value)
                onFieldChange('country', e.target.value)
              }}
              placeholder={isFa ? 'کشور' : 'Country'}
              className="text-end text-[12px] font-bold text-[var(--label)] bg-[var(--surface-2)] px-2 py-1 rounded-lg border-0 focus:outline-none max-w-[70px]"
            />
          </div>
        </div>

        {/* Mascot Name & Color */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="sparkles" style={{ fontSize: 16, color: '#F59E0B' }} />
            <div>
              <div className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'همراه هوشمند ۳بعدی' : '3D Companion'}</div>
              <div className="text-[10px] text-[var(--label-3)]">{isFa ? 'نام و استایل کاراکتر مربی' : 'Companion mascot name'}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={mascotName}
              onChange={e => {
                setMascotName(e.target.value)
                onFieldChange('mascotName', e.target.value)
              }}
              placeholder="فندق"
              className="text-end text-[12px] font-bold text-[var(--label)] bg-[var(--surface-2)] px-2 py-1 rounded-lg border-0 focus:outline-none max-w-[90px]"
            />
            <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-lg">
              {['blue', 'gold', 'emerald', 'purple'].map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    setMascotColor(color)
                    onFieldChange('mascotColor', color)
                  }}
                  className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                    mascotColor === color ? 'scale-125 ring-2 ring-white ring-offset-1' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor:
                      color === 'blue' ? '#0284C7' : color === 'gold' ? '#F59E0B' : color === 'emerald' ? '#10B981' : '#8B5CF6',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
