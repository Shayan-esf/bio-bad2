import { useRef } from 'react'
import { motion } from 'framer-motion'
import { NAME_SUGGESTIONS } from '../../store/companion-store.js'

export default function StepNaming({ name = 'فندق', onNameChange }) {
  const inputRef = useRef(null)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="w-full flex flex-col items-center text-center space-y-4"
      style={{ direction: 'rtl' }}
    >
      {/* Subtitle tag */}
      <span className="text-[12px] font-bold text-gray-400 dark:text-gray-500 tracking-wide">
        اولین آشنایی
      </span>

      {/* Main Title */}
      <h1 className="text-[26px] sm:text-[30px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        چی صداش کنیم؟
      </h1>

      {/* Description */}
      <p className="text-[14px] text-gray-500 dark:text-gray-400 font-medium m-0 max-w-xs">
        یه اسم که حس خودت رو داشته باشه.
      </p>

      {/* Input Field */}
      <div className="w-full max-w-xs pt-1">
        <div className="relative flex items-center justify-center">
          <input
            ref={inputRef}
            type="text"
            value={name}
            maxLength={18}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="مثلاً: فندق"
            className="w-full py-3.5 px-4 rounded-2xl bg-white dark:bg-[#181824] border border-gray-200 dark:border-white/10 text-center font-black text-[20px] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition-all"
            dir="auto"
          />
        </div>
      </div>

      {/* Suggestion Chips */}
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-sm pt-1">
        {NAME_SUGGESTIONS.map((item) => {
          const isSelected = name.trim() === item
          return (
            <button
              key={item}
              type="button"
              onClick={() => {
                onNameChange(item)
                if (inputRef.current) inputRef.current.focus()
              }}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-extrabold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs scale-105'
                  : 'bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300'
              }`}
            >
              {item}
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
