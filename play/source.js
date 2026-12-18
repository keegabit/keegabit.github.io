const incoming = new URLSearchParams(location.search)
const steam = document.querySelector('a.steam')
const url = new URL(steam.href)
const source = incoming.get('utm_source')?.trim()
if (source && /^[a-z0-9_.-]{1,64}$/i.test(source)) {
  url.searchParams.set('utm_source', source)
  url.searchParams.set('utm_medium', 'social')
}
for (const key of ['utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
  const value = incoming.get(key)?.trim()
  if (value && /^[a-z0-9_. -]{1,100}$/i.test(value)) url.searchParams.set(key, value)
}
steam.href = url.href
