import { todayISO } from '@shared/lib/i18n/format.js'

export const AUTO_BACKUP_DIR = 'openGym'
export const AUTO_BACKUP_KEEP = 14
const AUTO_BACKUP_NAME = /^opengym-backup-\d{4}-\d{2}-\d{2}(-[2-9])?\.json$/
export const BACKUP_FOLDER_FILE = 'opengym-backup-folder.json'

async function readJsonFile(name) {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    const r = await Filesystem.readFile({ path: name, directory: Directory.Data, encoding: Encoding.UTF8 })
    return JSON.parse(r.data)
  } catch { return null }
}

async function writeJsonFile(name, data) {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    await Filesystem.writeFile({ path: name, directory: Directory.Data, data: JSON.stringify(data), encoding: Encoding.UTF8 })
  } catch {}
}

export async function writeAutoBackup(state) {
  const day = todayISO()
  if (await writeToChosenFolder(state, day)) return
  let fs
  try { fs = await import('@capacitor/filesystem') } catch { return }
  const write = name => fs.Filesystem.writeFile({
    path: `${AUTO_BACKUP_DIR}/${name}`,
    directory: fs.Directory.Documents,
    data: JSON.stringify(state),
    encoding: fs.Encoding.UTF8,
    recursive: true,
  })
  let name = null
  for (const suffix of ['', '-2', '-3', '-4', '-5', '-6', '-7', '-8', '-9']) {
    const n = `opengym-backup-${day}${suffix}.json`
    try { await write(n); name = n; break } catch {}
  }
  if (!name) return
  await pruneAutoBackups(fs, name)
}

async function pruneAutoBackups({ Filesystem, Directory }, written) {
  let files
  try { files = (await Filesystem.readdir({ path: AUTO_BACKUP_DIR, directory: Directory.Documents })).files || [] } catch { return }
  const older = files
    .filter(f => typeof f === 'string' || f?.type !== 'directory')
    .map(f => (typeof f === 'string' ? f : f?.name))
    .filter(n => AUTO_BACKUP_NAME.test(n || '') && n !== written)
    .sort().reverse()
  for (const n of older.slice(AUTO_BACKUP_KEEP - 1)) {
    try { await Filesystem.deleteFile({ path: `${AUTO_BACKUP_DIR}/${n}`, directory: Directory.Documents }) } catch {}
  }
}

let folderPlugin = null
async function loadFolderPlugin() {
  if (folderPlugin) return
  const { registerPlugin } = await import('@capacitor/core')
  folderPlugin = registerPlugin('BackupFolder')
}

let folderState = null
const folderListeners = new Set()
const setFolderState = async next => {
  folderState = next
  await writeJsonFile(BACKUP_FOLDER_FILE, next)
  folderListeners.forEach(fn => { try { fn(next) } catch {} })
}

export async function backupFolder() {
  if (!folderState) {
    const saved = await readJsonFile(BACKUP_FOLDER_FILE)
    folderState = saved && typeof saved === 'object' ? saved : {}
  }
  return folderState
}

export function onBackupFolderChange(fn) {
  folderListeners.add(fn)
  return () => folderListeners.delete(fn)
}

export async function chooseBackupFolder() {
  await loadFolderPlugin()
  const picked = await folderPlugin.pick()
  if (!picked?.uri) return null
  const before = await backupFolder()
  if (before.uri && before.uri !== picked.uri) await releaseFolder(before.uri)
  const next = { uri: picked.uri, label: picked.label || null }
  await setFolderState(next)
  return next
}

export async function resetBackupFolder() {
  const before = await backupFolder()
  if (before.uri) await releaseFolder(before.uri)
  await setFolderState({})
  return folderState
}

async function releaseFolder(uri) {
  try { await loadFolderPlugin(); await folderPlugin.release({ uri }) } catch {}
}

async function writeToChosenFolder(state, day) {
  const folder = await backupFolder()
  if (!folder.uri) return false
  const name = `opengym-backup-${day}.json`
  try {
    await loadFolderPlugin()
    const { ok } = await folderPlugin.check({ uri: folder.uri })
    if (!ok) throw new Error('permission lost')
    await folderPlugin.write({ uri: folder.uri, name, data: JSON.stringify(state) })
  } catch {
    await setFolderState({ lost: true, lostLabel: folder.label || null })
    await releaseFolder(folder.uri)
    return false
  }
  try { await folderPlugin.prune({ uri: folder.uri, keep: AUTO_BACKUP_KEEP, pattern: AUTO_BACKUP_NAME.source, written: name }) } catch {}
  return true
}

export function _resetBackupFolder() { folderState = null; folderPlugin = null; folderListeners.clear() }
