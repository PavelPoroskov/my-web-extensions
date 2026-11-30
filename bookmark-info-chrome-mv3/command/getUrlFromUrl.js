import { page } from '../api-mid/index.js'
import {
  makeLogFunction,
} from '../api-low/index.js'

const logUU = makeLogFunction({ module: 'getUrlFromUrl' })

function checkUrl(url) {
  let resultUrl

  try {
    const o = new URL(url)

    if (o) {
      resultUrl = url
    }
  // eslint-disable-next-line no-unused-vars
  } catch (e)
  // eslint-disable-next-line no-empty
  {}

  return resultUrl
}

export async function getUrlFromUrl() {
  logUU('getUrlFromUrl () 00')

  const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const [activeTab] = tabs;

  if (!(activeTab?.id && activeTab?.url)) {
    return
  }

  let resultUrl
  const oUrl = new URL(activeTab.url)

  logUU('getUrlFromUrl () 11 oUrl', oUrl)
  const { hostname } = oUrl
  const baseDomain = hostname.split('.').slice(-2).join('.')

  if (baseDomain == '9gag.com') {
    const sampleUrl = oUrl.hash.split('#').at(1)
    resultUrl = checkUrl(sampleUrl)
  }

  if (baseDomain == 'dev.to') {
    const decoded = decodeURIComponent(oUrl.pathname)
    const i = decoded.indexOf('https://')

    if (-1 < i) {
      const sampleUrl = decoded.slice(i)
      resultUrl = checkUrl(sampleUrl)
    }
  }

  if (!resultUrl) {
    const sampleUrl = oUrl.searchParams.get('continue')
    resultUrl = checkUrl(sampleUrl)
  }

  if (!resultUrl) {
    const sampleUrl = oUrl.searchParams.get('redirect')
    resultUrl = checkUrl(sampleUrl)
  }


  if (resultUrl) {
    logUU('getUrlFromUrl () 99 call replaceUrlInTab ()')
    await page.replaceUrlInTab({ tabId: activeTab.id, url: resultUrl })
  }
}
