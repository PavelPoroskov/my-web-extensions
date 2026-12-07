import {
  DATED_TEMPLATE_OPENED,
  DATED_TEMPLATE_VISITED,
} from '../folder-title/index.js';
import {
  tagList,
} from '../api-mid/index.js';
import {
  urlEvents,
} from '../api/urlEvents.js'
import {
  isDatedFolderTemplate,
  getNewDatedTitle,
} from '../folder-title/index.js';
import {
  folderCreator,
} from '../folder-creator-api/index.js';
import {
  getDatedBookmarkList,
  removeDatedBookmarksForTemplate,
  removePreviousDatedBookmarks,
} from './bookmark-dated.js';
import {
  createBookmarkIgnoreInController,
  moveBookmarkIgnoreInController,
  removeBookmark,
} from './bookmark-ignore.js'

let lastCreatedBkmParentId
let lastCreatedBkmUrl

export function isBookmarkCreatedWithApi({ parentId, url }) {
  return parentId == lastCreatedBkmParentId && url == lastCreatedBkmUrl
}

async function createBookmarkWithApi({
  parentId,
  url,
  title,
}) {
  // logCBK('createBookmarkWithApi() 00', parentId, url)
  lastCreatedBkmParentId = parentId
  lastCreatedBkmUrl = url

  const bookmarkList = await chrome.bookmarks.search({ url })
  const deleteList = bookmarkList.filter((bkm) => bkm.parentId == parentId)

  await createBookmarkIgnoreInController({
    parentId,
    // index: 0,
    url,
    title,
  })

  await deleteList.reduce(
    (promiseChain, bkm) => promiseChain.then(
      () => removeBookmark(bkm.id)
    ),
    Promise.resolve(),
  );
}

export async function createBookmarkWithParentId({ parentId, url, title }) {
  const [parentNode] = await chrome.bookmarks.get(parentId)
  const parentTitle = parentNode.title

  const isDatedTemplate = isDatedFolderTemplate(parentTitle)

  if (isDatedTemplate) {

    const datedTitle = getNewDatedTitle(parentTitle)
    const datedFolder = await folderCreator.createFolder(datedTitle)
    await createBookmarkWithApi({ parentId: datedFolder.id, url, title })
    await removePreviousDatedBookmarks({ url, template: parentTitle })
  } else {

    await createBookmarkWithApi({ parentId, url, title })
  }
  await tagList.addTag({ parentId, parentTitle })

  urlEvents.onCreateBookmark({ url, parentTitle })
}

export async function createBookmarkWithParentTitle({ parentTitle, url, title }) {

  const { id: parentId } = await folderCreator.createFolder(parentTitle)
  await createBookmarkWithParentId({ parentId, url, title })
}

export async function createBookmarkOpened({ url, title }) {
  const list = await getDatedBookmarkList({ url, template: DATED_TEMPLATE_VISITED })

  if (0 < list.length) {
    return
  }

  await createBookmarkWithParentTitle({ url, title, parentTitle: DATED_TEMPLATE_OPENED })
}

export async function createBookmarkVisited({ url, title }) {
  await createBookmarkWithParentTitle({ url, title, parentTitle: DATED_TEMPLATE_VISITED })

  // visited replaces opened
  await removeDatedBookmarksForTemplate({ url, template: DATED_TEMPLATE_OPENED })
}

// export async function afterUserCreatedBookmarkInGUI({ parentId, id, url, index }) {
export async function afterUserCreatedBookmarkInGUI({ parentId, id, url}) {
  const [parentNode] = await chrome.bookmarks.get(parentId)
  const parentTitle = parentNode.title

  const isDatedTemplate = isDatedFolderTemplate(parentTitle)

  if (isDatedTemplate) {
    const datedTitle = getNewDatedTitle(parentTitle)
    const datedFolder = await folderCreator.createFolder(datedTitle)
    await moveBookmarkIgnoreInController({
      id,
      parentId: datedFolder.id,
      index: 0,
    })

    await removePreviousDatedBookmarks({ url, template: parentTitle })

  // } else {
  //   if (index !== 0) {
  //     await moveBookmarkIgnoreInController({ id, index: 0 })
  //   }
  }

  await tagList.addTag({ parentId, parentTitle })

  urlEvents.onCreateBookmark({ url, parentTitle })
}
