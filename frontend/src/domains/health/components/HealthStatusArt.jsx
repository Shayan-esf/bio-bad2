export function HeartBuddy({ tone }) {
  const quiet = tone === 'warning' || tone === 'alert'
  const happy = tone === 'good'
  return (
    <svg className="hc-status-art" viewBox="0 0 124 112" aria-hidden="true">
      <circle cx="60" cy="57" r="48" fill="var(--art-light)" opacity=".48"/>
      <path fill="var(--art-accent)" opacity=".42" d="M56 99Q20 102 5 64q24-2 34 19Q21 60 32 41q15 9 24 58M71 99q7-33 42-41-2 24-42 41"/>
      <ellipse cx="62" cy="100" rx="33" ry="5" fill="#204162" opacity=".17"/>
      <g className="hc-buddy">
        <g stroke="#642e4a" strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M53 73q0 17-11 20h-4M70 74q0 17 10 18h5"/>
          <path d={happy ? 'M34 57Q14 61 10 40M89 57q19 1 23-22' : 'M34 57Q17 61 17 74M89 57q17 8 16 17'}/>
        </g>
        <path fill="#c42757" d="M62 88C-21 45 38-4 62 26 90-7 141 49 62 88"/>
        <path fill="#ff5771" d="M62 82C-16 39 38-5 62 26 87-6 136 40 62 82"/>
        <path d="M32 36q2-9 12-10" fill="none" stroke="#ffb5af" strokeWidth="6" strokeLinecap="round"/>
        <g stroke="#522345" fill="none" strokeLinecap="round" strokeWidth="4">
          {quiet ? <path d="M41 49q4 5 9 0m22 0q5 5 9 0"/> :
            <path className="hc-buddy-eyes" d="M46 46v5m30-5v5"/>}
          <path d={happy ? 'M55 56q6 11 13 0Z' : quiet ? 'M57 60q4-3 8 0' : 'M57 56q4 5 8 0'} strokeWidth="2.6" fill={happy ? '#522345' : 'none'}/>
        </g>
        <path stroke="#ffa4a6" strokeWidth="5" strokeLinecap="round" d="M37 55h5m38 0h5"/>
      </g>
      {happy && <path fill="#ffb130" d="M13 11l3 9 8 3-8 3-3 9-3-9-8-3 8-3ZM99 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>}
    </svg>
  )
}

export function WatchSignal({ tone, syncing }) {
  const busy = tone === 'sky' || syncing
  const active = tone === 'emerald' || busy
  return (
    <svg className="hc-status-art" viewBox="0 0 124 112" aria-hidden="true">
      <g fill="none" stroke="var(--art-accent)" strokeWidth="2" opacity=".45">
        <circle cx="61" cy="55" r="48" strokeDasharray="3 5"/>
        <circle className={active ? 'hc-signal' : undefined} cx="61" cy="55" r="43"/>
      </g>
      <ellipse cx="61" cy="104" rx="31" ry="4" fill="#132f4d" opacity=".17"/>
      <g transform="rotate(-14 61 55)">
        <rect x="41" y="6" width="40" height="96" rx="10" fill="var(--art-accent)"/>
        <path d="M48 13h26M48 96h26" stroke="#fff" opacity=".4" strokeWidth="4" strokeLinecap="round"/>
        <rect x="91" y="38" width="7" height="16" rx="3" fill="#587189"/>
        <rect x="28" y="21" width="66" height="69" rx="19" fill="#435b78"/>
        <rect x="28" y="19" width="66" height="68" rx="19" fill="#deeff5"/>
        <rect x="32" y="23" width="58" height="60" rx="16" fill="#11253f"/>
        <path d="M34 56V39q0-14 14-14h28Z" fill="#fff" opacity=".09"/>
        <g fill="none" stroke="var(--art-screen)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          {busy ? <path className="hc-scan" d="M61 36a17 17 0 1 1-17 17"/> :
            tone === 'rose' ? <path d="M49 49h24v18H49ZM54 49v-6a7 7 0 0 1 14 0v6M61 57v3"/> :
            tone === 'amber' ? <path d="M48 40l26 26m0-26L48 66"/> :
            tone === 'teal' ? <path d="M48 53h1m11 0h1m11 0h1"/> :
            <path className="hc-trace" pathLength="100" d="M39 54h10l6-14 9 26 6-12h12"/>}
        </g>
      </g>
      {active && <path d="M93 22q10 2 12 12M94 13q17 3 21 20" fill="none" stroke="var(--art-accent)" strokeWidth="4" strokeLinecap="round"/>}
    </svg>
  )
}
