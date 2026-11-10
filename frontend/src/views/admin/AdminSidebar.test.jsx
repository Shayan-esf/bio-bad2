// @vitest-environment happy-dom
// The sidebar groups «مدیریت برنامه‌ها» apart from «محتوا و اطلاع‌رسانی», and the group
// only lists the tabs an operator may open.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AdminSidebar from './AdminSidebar.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mounted = []
async function mount(el) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  await act(async () => root.render(el))
  return host
}

const groupTitle = (host, title) =>
  [...host.querySelectorAll('.adm-sidebar-section-title')].find(el => el.textContent.includes(title))

const labelsOfGroup = (host, title) => {
  const head = groupTitle(host, title)
  if (!head) return []
  const wrapper = head.parentElement
  return [...wrapper.querySelectorAll('button[role="tab"]')].map(b => b.textContent.trim())
}

beforeEach(() => {
  mounted.length = 0
})

afterEach(() => {
  act(() => mounted.forEach(root => root.unmount()))
  document.body.innerHTML = ''
})

describe('AdminSidebar groups', () => {
  it('keeps programs management in its own group, apart from content', async () => {
    const host = await mount(<AdminSidebar onSelectTab={() => {}} />)

    expect(groupTitle(host, 'مدیریت برنامه‌ها')).toBeTruthy()
    expect(groupTitle(host, 'محتوا و اطلاع‌رسانی')).toBeTruthy()

    const programs = labelsOfGroup(host, 'مدیریت برنامه‌ها')
    expect(programs).toContain('مدیریت چالش‌های ۳۰ روزه')
    expect(programs).toContain('پکیج‌های جامع ۳۶۰ درجه')
    expect(programs).toContain('پک‌های برنامه تمرینی')
    expect(programs).toContain('بانک رژیم ادمین')
    expect(programs).toContain('بانک مکمل ادمین')
    expect(programs).not.toContain('بنرهای صفحات و اسلایدرها')

    const content = labelsOfGroup(host, 'محتوا و اطلاع‌رسانی')
    expect(content).toContain('بنرهای صفحات و اسلایدرها')
    expect(content).toContain('بانک و کاتالوگ حرکات')
    expect(content).not.toContain('مدیریت چالش‌های ۳۰ روزه')
  })

  it('shows the program tabs to an operator who only holds the old program_bank permission', async () => {
    const host = await mount(
      <AdminSidebar
        onSelectTab={() => {}}
        adminUser={{ admin: true, adminRole: 'custom', adminPermissions: ['program_bank'] }}
      />
    )

    const programs = labelsOfGroup(host, 'مدیریت برنامه‌ها')
    expect(programs).toContain('بانک رژیم ادمین')
    expect(programs).toContain('بانک مکمل ادمین')
    expect(programs).not.toContain('مدیریت چالش‌های ۳۰ روزه')

    expect(groupTitle(host, 'محتوا و اطلاع‌رسانی')).toBeFalsy()
  })
})
