#!/bin/sh
# Usage: sh scripts/smoke-containers.sh <api-image> <web-image>
# No host ports, deployment volumes, .env files or outbound network.
set -eu
api_image=${1:?API image required}
web_image=${2:?Web image required}
network=$(docker network create --internal "opengym-smoke-$$")
api=''
web=''
cleanup() {
  if [ -n "$web" ]; then docker stop -t 5 "$web" >/dev/null || true; fi
  if [ -n "$api" ]; then docker stop -t 30 "$api" >/dev/null || true; fi
  docker network rm "$network" >/dev/null
}
trap cleanup EXIT
trap 'exit 1' INT TERM
api=$(docker run -d --rm --pull=never --network "$network" --network-alias api \
  --tmpfs /data:rw,noexec,nosuid,size=128m -e PORT=3123 -e RP_ID=gym.example \
  -e ORIGIN=https://gym.example -e ADMIN_LOCAL_AUTH=0 "$api_image")
web=$(docker run -d --rm --pull=never --network "$network" --network-alias web \
  -e PORT=3123 -e BASE_PATH=/gym -e NGINX_PORT=8090 "$web_image")
attempt=0
until docker exec "$api" wget -qO /dev/null http://127.0.0.1:3123/api/health &&
      docker exec "$web" wget -qO /dev/null http://127.0.0.1:8090/gym/index.html; do
  attempt=$((attempt + 1))
  if [ "$attempt" -ge 30 ]; then echo "Container startup failed" >&2; exit 1; fi
  sleep 1
done
docker exec "$web" nginx -t
docker exec -i "$api" node --input-type=module - <<'JS'
import assert from 'node:assert/strict'
const get = path => fetch('http://web:8090/gym/' + path, {
  redirect: 'error', signal: AbortSignal.timeout(5000), headers: { 'User-Agent': 'OpenGym/Smoke' }
})
const shell = await get('index.html')
assert.equal(shell.status, 200)
const entry = (await shell.text()).match(/src="\.\/assets\/([^"]+\.js)"/)?.[1]
assert.ok(entry)
const asset = await get('assets/' + entry)
assert.equal(asset.status, 200)
assert.match(asset.headers.get('cache-control') || '', /immutable/)
const health = await get('api/health')
assert.equal(health.status, 200)
assert.equal((await health.json()).writable, true)
assert.equal((await get('api/assistant/telemetry')).status, 403)
assert.equal((await get('api/admin/ai/config')).status, 401)
console.log('Container checks passed')
JS
