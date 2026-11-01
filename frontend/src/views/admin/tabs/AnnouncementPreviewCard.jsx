import Icon from '@shared/ui/Icon.jsx'

export default function AnnouncementPreviewCard({
  title,
  content,
  priority,
  displayMode,
  targetAudience,
  ctaText,
  activeCategory,
  displayModeLabels,
  audienceLabels,
  previewExpanded,
  setPreviewExpanded,
  previewDismissed,
  setPreviewDismissed,
}) {
  return (
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name="sparkles" size={15} />
                <h4 style={{ margin: 0, fontSize: 13.5, fontWeight: 800, color: 'var(--label)' }}>
                  پیش‌نمایش زنده در نمای کاربر
                </h4>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setPreviewExpanded(x => !x)}
                  style={{
                    fontSize: 11,
                    padding: '3px 8px',
                    borderRadius: 6,
                    border: '1px solid var(--sep)',
                    background: previewExpanded ? 'var(--acc)' : 'var(--surface-2)',
                    color: previewExpanded ? '#fff' : 'var(--label)',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  {previewExpanded ? 'استیت باز شده' : 'استیت خلاصه'}
                </button>
                {previewDismissed && (
                  <button
                    type="button"
                    onClick={() => setPreviewDismissed(false)}
                    style={{
                      fontSize: 11,
                      padding: '3px 8px',
                      borderRadius: 6,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      cursor: 'pointer',
                    }}
                  >
                    نمایش مجدد
                  </button>
                )}
              </div>
            </div>

            <div style={{ fontSize: 11, color: 'var(--label-3)', marginBottom: 10 }}>
              قالب انتخابی: <strong>{displayModeLabels[displayMode]?.label}</strong> · مخاطب: <strong>{audienceLabels[targetAudience]}</strong>
            </div>

            {/* Preview Box Container */}
            {previewDismissed ? (
              <div
                style={{
                  padding: 20,
                  borderRadius: 14,
                  border: '1px dashed var(--sep)',
                  textAlign: 'center',
                  color: 'var(--label-3)',
                  fontSize: 12,
                }}
              >
                اعلان توسط کاربر بسته شد. برای تست مجدد روی «نمایش مجدد» کلیک کنید.
              </div>
            ) : displayMode === 'ticker' ? (
              /* Ticker Mode Preview */
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: activeCategory.bg,
                  border: `1px solid ${activeCategory.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: activeCategory.color,
                      flexShrink: 0,
                      boxShadow: `0 0 8px ${activeCategory.color}`,
                    }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {title || 'عنوان نوار باریک فوری'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => setPreviewExpanded(x => !x)}
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: activeCategory.color,
                      background: 'transparent',
                      border: 0,
                      cursor: 'pointer',
                      padding: '2px 4px',
                    }}
                  >
                    {previewExpanded ? 'بستن متن' : 'مشاهده کامل'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDismissed(true)}
                    style={{ background: 'transparent', border: 0, color: 'var(--label-3)', cursor: 'pointer', padding: 2 }}
                  >
                    <Icon name="x" size={13} />
                  </button>
                </div>
              </div>
            ) : displayMode === 'modal_popup' ? (
              /* Modal Mode Preview */
              <div
                style={{
                  padding: 16,
                  borderRadius: 16,
                  background: 'var(--surface)',
                  border: `2px solid ${activeCategory.color}`,
                  boxShadow: `0 8px 30px color-mix(in srgb, ${activeCategory.color} 25%, transparent)`,
                  position: 'relative',
                }}
              >
                <button
                  type="button"
                  onClick={() => setPreviewDismissed(true)}
                  style={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    borderRadius: 8,
                    padding: 4,
                    color: 'var(--label-2)',
                    cursor: 'pointer',
                  }}
                  title="بستن دیالوگ"
                >
                  <Icon name="x" size={14} />
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: activeCategory.color,
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={activeCategory.icon} size={16} />
                  </div>
                  <div>
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: activeCategory.color }}>
                      {activeCategory.label}
                    </span>
                    <h5 style={{ margin: 0, fontSize: 13.5, fontWeight: 800, color: 'var(--label)' }}>
                      {title || 'عنوان پاپ‌آپ سراسری'}
                    </h5>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, marginTop: 8 }}>
                  {previewExpanded
                    ? (content || 'متن کامل پیام در حالت پاپ‌آپ باز شده همراه با تمامی پاراگراف‌ها...')
                    : (content ? content.slice(0, 110) + (content.length > 110 ? '...' : '') : 'متن خلاصه پیام...')}
                </div>
                {content.length > 110 && (
                  <button
                    type="button"
                    onClick={() => setPreviewExpanded(x => !x)}
                    style={{
                      marginTop: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      color: activeCategory.color,
                      background: 'transparent',
                      border: 0,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    {previewExpanded ? 'بستن متن کامل' : 'مشاهده کامل متن'}
                  </button>
                )}
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  {ctaText && (
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: 10,
                        background: activeCategory.color,
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 12,
                        border: 0,
                        cursor: 'pointer',
                      }}
                    >
                      {ctaText}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewDismissed(true)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 10,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      color: 'var(--label)',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    متوجه شدم
                  </button>
                </div>
              </div>
            ) : displayMode === 'card_highlight' ? (
              /* Card Highlight Preview */
              <div
                style={{
                  padding: 16,
                  borderRadius: 16,
                  background: `linear-gradient(135deg, ${activeCategory.bg}, var(--surface-2))`,
                  border: `1.5px solid ${activeCategory.color}`,
                  boxShadow: `0 4px 20px color-mix(in srgb, ${activeCategory.color} 20%, transparent)`,
                  position: 'relative',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: activeCategory.color,
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name={activeCategory.icon} size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 10.5, fontWeight: 800, color: activeCategory.color }}>
                          {activeCategory.label}
                        </span>
                        {priority === 'urgent' && (
                          <span style={{ fontSize: 10, color: 'var(--red)', fontWeight: 800, background: 'color-mix(in srgb, var(--red) 15%, transparent)', padding: '1px 5px', borderRadius: 4 }}>
                            ⚡ فوری
                          </span>
                        )}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)', marginTop: 2 }}>
                        {title || 'عنوان کارت برجسته و هایلایت'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewDismissed(true)}
                    style={{ background: 'transparent', border: 0, color: 'var(--label-3)', cursor: 'pointer', padding: 4 }}
                  >
                    <Icon name="x" size={15} />
                  </button>
                </div>

                <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 8, lineHeight: 1.6 }}>
                  {previewExpanded
                    ? (content || 'متن کامل پیام با تمامی جزئیات و نکات ویژه برای کاربران...')
                    : (content ? content.slice(0, 110) + (content.length > 110 ? '...' : '') : 'متن پیام در کارت ویژه...')}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
                  {content.length > 110 ? (
                    <button
                      type="button"
                      onClick={() => setPreviewExpanded(x => !x)}
                      style={{
                        background: 'transparent',
                        border: 0,
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: activeCategory.color,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {previewExpanded ? 'بستن متن' : 'مشاهده کامل متن'}
                    </button>
                  ) : <div />}

                  {ctaText && (
                    <button
                      type="button"
                      style={{
                        padding: '6px 14px',
                        borderRadius: 8,
                        background: activeCategory.color,
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 11.5,
                        border: 0,
                        cursor: 'pointer',
                      }}
                    >
                      {ctaText}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Standard Banner Mode Preview */
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: activeCategory.bg,
                  border: `1px solid ${activeCategory.color}`,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: 'var(--surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: activeCategory.color,
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  <Icon name={activeCategory.icon} size={16} />
                </div>

                <div style={{ flex: 1, minWidth: 0, paddingLeft: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
                      {title || 'عنوان بنر بالای صفحه'}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        color: activeCategory.color,
                        background: 'var(--surface)',
                        padding: '1px 6px',
                        borderRadius: 4,
                      }}
                    >
                      {activeCategory.label}
                    </span>
                    {priority === 'urgent' && (
                      <span style={{ fontSize: 10, color: 'var(--red)', fontWeight: 800, background: 'color-mix(in srgb, var(--red) 15%, transparent)', padding: '1px 5px', borderRadius: 4 }}>
                        فوری
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 4, lineHeight: 1.5 }}>
                    {previewExpanded
                      ? (content || 'متن کامل اعلان با تمام پاراگراف‌ها...')
                      : (content ? content.slice(0, 110) + (content.length > 110 ? '...' : '') : 'متن پیام اعلان عمومی...')}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                    {content.length > 110 && (
                      <button
                        type="button"
                        onClick={() => setPreviewExpanded(x => !x)}
                        style={{
                          background: 'transparent',
                          border: 0,
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: activeCategory.color,
                          cursor: 'pointer',
                          padding: 0,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <span>{previewExpanded ? 'بستن متن' : 'مشاهده کامل'}</span>
                        <Icon name={previewExpanded ? 'chevronUp' : 'chevronDown'} size={12} />
                      </button>
                    )}

                    {ctaText && (
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--acc)' }}>
                        {ctaText} ←
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewDismissed(true)}
                  style={{
                    background: 'transparent',
                    border: 0,
                    color: 'var(--label-3)',
                    cursor: 'pointer',
                    padding: 4,
                    flexShrink: 0,
                  }}
                  title="بستن اعلان"
                >
                  <Icon name="x" size={15} />
                </button>
              </div>
            )}
          </div>
  )
}
