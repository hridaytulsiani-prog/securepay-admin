// PostHog page analytics. Does nothing until VITE_POSTHOG_KEY is set at build time.
// Only page visits and time on page are sent: no clicks, no form values, no screen recording.
import posthog from 'posthog-js'

const KEY = import.meta.env.VITE_POSTHOG_KEY
// Our own subdomain, a PostHog managed reverse proxy (US region).
const HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://t.escrosafe.com'
// Campaign tags that may stay in a URL. Everything else after "?" or "#" can be a secret.
const KEEP = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid']
// The part of a path after these words is an order number, id or token.
const PRIVATE = /\/(orders|merchants|merchant-risk|customer-performance|merchant-issues|pa-evidence)\/[^/]+/g

function clean(value) {
  if (value.startsWith('/')) return value.split(/[?#]/)[0].replace(PRIVATE, '/$1/:id')
  if (!/^https?:\/\//.test(value)) return value
  const url = new URL(value)
  const tags = new URLSearchParams([...url.searchParams].filter(([name]) => KEEP.includes(name))).toString()
  return url.origin + url.pathname.replace(PRIVATE, '/$1/:id') + (tags ? `?${tags}` : '')
}

function scrub(properties) {
  for (const [name, value] of Object.entries(properties || {})) {
    if (/keyword/i.test(name)) delete properties[name] // the search words from the referring page
    else if (typeof value === 'string' && /url|referrer|pathname|href/i.test(name)) properties[name] = clean(value)
  }
}

export function startAnalytics(app) {
  if (!KEY) return
  posthog.init(KEY, {
    api_host: HOST,
    ui_host: 'https://us.posthog.com',
    defaults: '2026-08-30',
    capture_pageview: 'history_change',
    capture_pageleave: true,
    autocapture: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    advanced_disable_flags: true, // that request would carry the raw page URL
    disable_session_recording: true,
    disable_external_dependency_loading: true, // no scripts from PostHog, so the CSP stays strict
    before_send: (event) => {
      if (event) {
        scrub(event.properties)
        scrub(event.$set)
        scrub(event.$set_once)
      }
      return event
    },
  })
  posthog.register({ app })
}
