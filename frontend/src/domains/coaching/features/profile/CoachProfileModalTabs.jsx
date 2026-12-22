import CoachPackagesTab from './components/CoachPackagesTab.jsx'
import CoachHonorsTab from './components/CoachHonorsTab.jsx'
import CoachCaseStudiesTab from './components/CoachCaseStudiesTab.jsx'
import CoachSubscriptionsTab from './components/CoachSubscriptionsTab.jsx'
import CoachProfileInfoTab from './components/CoachProfileInfoTab.jsx'
import CoachSocialTab from './components/CoachSocialTab.jsx'
import CoachCareerTimelineTab from './components/CoachCareerTimelineTab.jsx'

export default function CoachProfileModalTabs({
  activeTab,
  packagesProps,
  honorsProps,
  caseStudiesProps,
  careerProps,
  historyProps,
  profileProps,
  socialProps,
}) {
  if (activeTab === 'packages') return <CoachPackagesTab {...packagesProps} />
  if (activeTab === 'honors') return <CoachHonorsTab {...honorsProps} />
  if (activeTab === 'case-studies') return <CoachCaseStudiesTab {...caseStudiesProps} />
  if (activeTab === 'career') return <CoachCareerTimelineTab {...careerProps} />
  if (activeTab === 'history') return <CoachSubscriptionsTab {...historyProps} />
  if (activeTab === 'profile') return <CoachProfileInfoTab {...profileProps} />
  if (activeTab === 'socials') return <CoachSocialTab {...socialProps} />
  return null
}
