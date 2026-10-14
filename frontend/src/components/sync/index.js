// The connection to a server as the screens word it: the status banner, the "Server & sync"
// block in Settings, and the Android auto-backup folder row. The state itself is the store's
// (`sync` in useStore.js); this only words it and offers what to do about it.
//
// Files inside components/ never import this barrel; only code outside components/ does:
//
//   import { SyncBanner, ServerSyncSection } from '../components/sync'
export { default as SyncBanner, PENDING_GRACE_MS, useConnectionTrouble, showsConnection, showsLocalLine } from './SyncBanner.jsx'
export {
  hostOf, isOnline, useOnline, connectionView, actionLabel, syncNowWithToast,
  pairAgain, connectServer, signInAgain, passkeySignIn, leaveServer,
  OwedSheet, ServerSyncSection, KeptChangesRows,
} from './ServerSync.jsx'
export { default as BackupFolderRow, useBackupFolder, autoBackupSubtitle } from './BackupFolderRow.jsx'
