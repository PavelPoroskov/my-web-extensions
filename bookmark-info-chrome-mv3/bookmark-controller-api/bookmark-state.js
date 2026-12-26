import {
  DATED_TEMPLATE_OPENED,
  DATED_TEMPLATE_VISITED,
  STATE_TITLE,
} from '../folder-title/index.js';
import {
  folderCreator,
} from '../folder-creator-api/index.js';
import {
  getNewDatedTitleSimple,
  isDatedTitleForTemplate,
} from '../folder-title/index.js';
import {
  createBookmarkIgnoreInController,
  removeBookmark,
} from './bookmark-ignore.js';

async function getStateBookmarkList({ url, template }) {
  const { id: parentId } = await folderCreator.createFolder(STATE_TITLE)

  const listByUrl = await chrome.bookmarks.search({ url })
  const filteredList = listByUrl
    .filter((bkm) => bkm.parentId == parentId)
    .filter(({ title }) => isDatedTitleForTemplate({ title, template }))

  return filteredList
}

async function removeStateBookmarksForTemplate({ url, template }) {
  const removeFolderList = await getStateBookmarkList({ url, template })

  await Promise.all(
    removeFolderList.map(
      ({ id }) => removeBookmark(id)
    )
  )
}

async function createStateBookmarkWithParentTitle({ parentTitle, url, title }) {

  const { id: parentId } = await folderCreator.createFolder(parentTitle)

  const newBkm = await createBookmarkIgnoreInController({
    parentId,
    index: 0,
    url,
    title,
  })

  return newBkm
}

async function createStateBookmarkOpened(url) {
  const list = await getStateBookmarkList({ url, template: DATED_TEMPLATE_VISITED })

  if (0 < list.length) {
    return
  }

  const title = getNewDatedTitleSimple(DATED_TEMPLATE_OPENED)
  await createStateBookmarkWithParentTitle({ url, title, parentTitle: STATE_TITLE, index: 0 })
}

async function createStateBookmarkVisited(url) {
  const title = getNewDatedTitleSimple(DATED_TEMPLATE_VISITED)
  const { id } = await createStateBookmarkWithParentTitle({ url, title, parentTitle: STATE_TITLE, index: 0 })

  // visited replaces opened
  await removeStateBookmarksForTemplate({ url, template: DATED_TEMPLATE_OPENED })

  const visitedList = await getStateBookmarkList({ url, template: DATED_TEMPLATE_VISITED })
  const removeList = visitedList
    .filter((bkm) => bkm.title == title)
    .filter((bkm) => bkm.id != id)

  await Promise.all(
    removeList.map(
      ({ id }) => removeBookmark(id)
    )
  )
}

class UrlState {
  constructor () {
    this.isOn = false
  }

  useSettings({ isOn }) {
    this.isOn = isOn
  }

  async markUrlOpened(url) {
    if (!this.isOn) {
      return
    }

    if (url.startsWith('chrome:') || url.startsWith('about:')) {
      return
    }

    await createStateBookmarkOpened(url)
  }

  async markUrlVisited(url) {
    if (!this.isOn) {
      return
    }

    if (url.startsWith('chrome:') || url.startsWith('about:')) {
      return
    }

    await createStateBookmarkVisited(url)
  }
}


export const urlState = new UrlState()
