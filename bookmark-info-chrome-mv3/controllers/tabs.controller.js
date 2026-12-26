import {
  updateActiveTab,
  urlEvents,
} from '../api/index.js'
import {
  extensionSettings,
  memo,
} from '../api-mid/index.js'
import {
  CacheWithLimit,
  makeLogFunction,
} from '../api-low/index.js'
import {
  USER_OPTION,
} from '../constant/index.js'
import {
  isYouTubeChannelWithoutSubdir,
} from '../url-api/index.js'
import {
  urlState,
} from '../bookmark-controller-api/bookmark-state.js'

const logTC = makeLogFunction({ module: 'tabs.controller.js' })
const redirectedUrl = new CacheWithLimit({ name: 'redirectedUrl', size: 20 })

export const tabsController = {
  // onCreated(Tab) {
  //   logTC('tabs.onCreated', Tab);
  // },
  async onUpdated(tabId, changeInfo, Tab) {
    logTC('tabs.onUpdated 00', 'tabId', tabId, 'Tab.index', Tab.index);
    logTC('tabs.onUpdated 00 ------changeInfo', changeInfo);
    // logTC('tabs.onUpdated 00 ------Tab', Tab);

    let settings

    if (changeInfo?.url) {
      const newUrl = changeInfo.url
      settings = await extensionSettings.get()

      if (settings[USER_OPTION.YOUTUBE_REDIRECT_CHANNEL_TO_VIDEOS]) {
        if (isYouTubeChannelWithoutSubdir(newUrl)) {

          const isRedirectedBefore = !!redirectedUrl.get(`${tabId}#${newUrl}`)
          logTC('tabs.onUpdated ', newUrl, 'isRedirectedBefore ', isRedirectedBefore);

          if (!isRedirectedBefore) {
            const oUrl = new URL(newUrl)
            oUrl.pathname = `${oUrl.pathname}/videos`
            const redirectUrl = oUrl.toString()
            logTC('tabs.onUpdated ', changeInfo?.status, 'tabId', tabId, 'redirectUrl', redirectUrl);

            redirectedUrl.add(`${tabId}#${newUrl}`)
            await chrome.tabs.update(tabId, { url: redirectUrl })

            return
          }
        }
      }
    }

    if (Tab.active && changeInfo?.status == 'complete') {
      memo.activeTabUrl = Tab.url

      urlEvents.onVisitUrl({ url: Tab.url })
      urlEvents.clearUrlInTab({ tabId, url: Tab.url })

      updateActiveTab({
        tabId,
        debugCaller: `tabs.onUpdated complete`,
      })
    }

    if (changeInfo?.url) {
      if (Tab.active) {
        // if (changeInfo?.status == 'complete') {

        // }
        urlState.markUrlVisited(changeInfo?.url)
      } else {
        urlState.markUrlOpened(changeInfo?.url)
      }

      if (settings[USER_OPTION.CLOSE_DUPLICATE_TABS_ON_OPEN_URL]) {
        console.log('11', Tab)

        const tabList = await chrome.tabs.query({ url: changeInfo.url });
        const filteredTabList = tabList
          .filter((item) => item.id != tabId)
          .filter((item) => !(item.url == 'chrome://newtab/' || item.url == 'about:newtab'))
          .filter((item) => item.index != Tab.index - 1)

        console.log('22', filteredTabList)

        if (0 < filteredTabList.length) {
          await chrome.tabs.remove(
            filteredTabList.map(({ id }) => id)
          )
        }
      }

    }
  },
  async onActivated({ tabId }) {
    logTC('tabs.onActivated 00', 'memo[\'activeTabId\'] <=', tabId);

    // detect tab was changed
    // if (memo.activeTabId !== tabId) {
    //   memo.previousTabId = memo.activeTabId;
    //   memo.activeTabId = tabId;
    // }
    memo.activeTabId = tabId;

    updateActiveTab({
      tabId,
      debugCaller: 'tabs.onActivated'
    });

    try {
      const Tab = await chrome.tabs.get(tabId);

      if (Tab) {
        logTC('tabs.onActivated 11', Tab.index, tabId, Tab.url);
        // Chrome for new tab: empty Tab.url, empty Tab.title, not empty Tab.pendingUrl
        // Chrome for existed tab: not empty Tab.url, not empty Tab.title, undefined Tab.pendingUrl
        memo.activeTabUrl = Tab.pendingUrl || Tab.url

        // QUESTION: on open windows with stored tabs. every tab is activated?
        // firefox: only one active tab

        if (Tab.url) {
          urlState.markUrlVisited(Tab.url)
        }

        urlEvents.onVisitUrl({ url: memo.activeTabUrl })
      }
    } catch (er) {
      logTC('tabs.onActivated. IGNORING. tab was deleted', er);
    }
  },
  async onRemoved(tabId) {
    logTC('tabs.onRemoved 00', tabId);
    // 1) manually close active tab
    // 2) manually close not active tab
    // 3) close tab on close window = 1)
  }
}
