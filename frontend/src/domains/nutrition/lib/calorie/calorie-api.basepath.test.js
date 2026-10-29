// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchFoods, fetchFoodById, fetchFoodCategories } from './calorie-api.js'
import { appBase } from '@shared/api/app-base.js'

const calls = []
beforeEach(() => {
  calls.length = 0
  vi.stubGlobal('fetch', vi.fn(url => {
    calls.push(String(url))
    return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) })
  }))
})
afterEach(() => { vi.unstubAllGlobals() })

// A subpath deployment (web/nginx.conf.template, BASE_PATH=/gym): the app is served at /gym/ and
// the API answers under /gym/api/. Every calorie call has to carry that prefix or it reaches the
// proxy's own root, where nothing answers it.
describe('calorie-api under a subpath deployment', () => {
  beforeEach(() => { window.history.replaceState({}, '', '/gym/') })

  it('appBase is the deployment prefix', () => {
    expect(appBase()).toBe('/gym/')
  })

  it('fetchFoods asks the deployment prefix for foods', async () => {
    await fetchFoods({ q: 'برنج' })
    expect(calls[0]).toMatch(/^\/gym\/api\/calorie\/foods\?/)
  })

  it('fetchFoodById asks the deployment prefix for one food', async () => {
    await fetchFoodById('f1')
    expect(calls[0]).toBe('/gym/api/calorie/foods/f1')
  })

  it('fetchFoodCategories asks the deployment prefix for categories', async () => {
    await fetchFoodCategories()
    expect(calls[0]).toBe('/gym/api/calorie/categories')
  })
})
