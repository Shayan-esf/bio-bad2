import { describe, expect, it } from 'vitest'
import { isEmbed, parseVideoSource } from '../../../domains/video-courses/lib/video-source.js'

/* The player is chosen by host, and an embed src is rebuilt from the id — the pasted link itself
   never becomes an iframe src. These tests pin both halves: the kind a host maps to, and the
   fact that a link which cannot be parsed into an id is opened, not framed. */
describe('parseVideoSource', () => {
  it('treats an empty value as no video', () => {
    expect(parseVideoSource('')).toEqual({ kind: 'none', src: '' })
    expect(parseVideoSource(null)).toEqual({ kind: 'none', src: '' })
    expect(parseVideoSource('   ')).toEqual({ kind: 'none', src: '' })
  })

  it('plays a direct file link natively, including an in-app relative path', () => {
    expect(parseVideoSource('/media/intro.mp4')).toEqual({ kind: 'native', src: '/media/intro.mp4' })
    expect(parseVideoSource('https://cdn.example.com/v/session-1.MP4')).toEqual({
      kind: 'native',
      src: 'https://cdn.example.com/v/session-1.MP4',
    })
    expect(parseVideoSource('https://cdn.example.com/v/session.webm').kind).toBe('native')
  })

  it('does not promise HLS it cannot play', () => {
    expect(parseVideoSource('https://cdn.example.com/live/index.m3u8')).toEqual({
      kind: 'external',
      src: 'https://cdn.example.com/live/index.m3u8',
    })
  })

  it('builds a YouTube embed from the parsed id, never from the raw link', () => {
    const watch = parseVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123')
    expect(watch).toEqual({ kind: 'youtube', src: 'https://www.youtube.com/embed/dQw4w9WgXcQ' })
    expect(watch.src).not.toContain('list=')

    expect(parseVideoSource('https://youtu.be/dQw4w9WgXcQ?t=10').src).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
    expect(parseVideoSource('https://www.youtube.com/shorts/dQw4w9WgXcQ').src).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
    expect(parseVideoSource('https://www.youtube.com/embed/dQw4w9WgXcQ').src).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
  })

  it('opens a YouTube link it cannot read an id from instead of framing it', () => {
    expect(parseVideoSource('https://www.youtube.com/watch?v=bad')).toEqual({
      kind: 'external',
      src: 'https://www.youtube.com/watch?v=bad',
    })
  })

  it('builds Vimeo and Aparat players from the id', () => {
    expect(parseVideoSource('https://vimeo.com/76979871')).toEqual({
      kind: 'vimeo',
      src: 'https://player.vimeo.com/video/76979871',
    })
    expect(parseVideoSource('https://www.aparat.com/v/abc12')).toEqual({
      kind: 'aparat',
      src: 'https://www.aparat.com/video/video/embed/videohash/abc12/vt/frame',
    })
  })

  it('falls back to an external card for an unknown host', () => {
    expect(parseVideoSource('https://example.com/watch?v=abc123')).toEqual({
      kind: 'external',
      src: 'https://example.com/watch?v=abc123',
    })
    expect(parseVideoSource('https://www.aparat.com/video/video/embed/videohash/abc12/vt/frame').kind).toBe('external')
  })

  it('refuses a non-http scheme, so a javascript: link cannot ride into a player', () => {
    expect(parseVideoSource('javascript:alert(1)')).toEqual({ kind: 'external', src: 'javascript:alert(1)' })
    expect(parseVideoSource('ftp://cdn.example.com/a.mp4')).toEqual({ kind: 'external', src: 'ftp://cdn.example.com/a.mp4' })
  })

  it('names the three kinds that are embedded', () => {
    expect(isEmbed('youtube')).toBe(true)
    expect(isEmbed('vimeo')).toBe(true)
    expect(isEmbed('aparat')).toBe(true)
    expect(isEmbed('native')).toBe(false)
    expect(isEmbed('external')).toBe(false)
    expect(isEmbed('none')).toBe(false)
  })
})
