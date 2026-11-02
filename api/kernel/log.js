/* The one outlet for a module's operational chatter.
 *
 * A module writes through `log` rather than the console, so the instance can point that chatter
 * somewhere else — a test that wants silence, a ship that wants JSON lines — without anyone
 * touching the call sites. The default sink is the console, unchanged: same stream, same
 * formatting, same arguments. Nothing here decides whether a message is worth a record; a
 * decision an operator reads back later is an audit event and goes through kernel/audit.js.
 */
const CONSOLE = {
  log: (...a) => console.log(...a),
  info: (...a) => console.info(...a),
  warn: (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
  debug: (...a) => console.debug(...a),
}

let sink = CONSOLE

/* Replace the outlet with a partial — anything the new sink does not name keeps writing where it
   does today. Passing nothing puts the console back. */
export function setLogSink(next) {
  sink = next ? { ...CONSOLE, ...next } : CONSOLE
}

export const log = {
  log: (...a) => sink.log(...a),
  info: (...a) => sink.info(...a),
  warn: (...a) => sink.warn(...a),
  error: (...a) => sink.error(...a),
  debug: (...a) => sink.debug(...a),
}
