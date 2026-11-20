import fs from 'node:fs'

const file = 'frontend/src/domains/subscription/components/WelcomeSubscriptionModal.jsx'
let text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')

const swap = (from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from.slice(0, 80))
  text = text.split(from).join(to)
}

swap(
  `                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 text-lg">
                  🎁
                </div>`,
  `                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 text-lg">
                  <Icon name="gift" className="text-[17px]" />
                </div>`
)

swap(
  `                  <div className="w-6 h-6 rounded-lg bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-xs font-black">
                    🎁
                  </div>`,
  `                  <div className="w-6 h-6 rounded-lg bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-xs font-black">
                    <Icon name="gift" className="text-[13px]" />
                  </div>`
)

// Both tick badges are identical: replace every remaining occurrence.
swap(
  `                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-xs font-black">
                    ✓
                  </div>`,
  `                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-xs font-black">
                    <Icon name="check" className="text-[12px]" />
                  </div>`
)

const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u
if (emoji.test(text)) throw new Error('emoji still present')

fs.writeFileSync(file, text.replace(/\n/g, '\r\n'))
console.log('patched', file)
