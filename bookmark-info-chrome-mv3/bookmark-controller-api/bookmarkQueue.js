import {
  memo,
} from '../api-mid/index.js'
import {
  makeLogFunction,
} from '../api-low/index.js'
import {
  updateActiveTab,
} from '../api/index.js'
import {
  moveBookmarkIgnoreInController,
  removeBookmark,
} from './bookmark-ignore.js'
import {
  afterUserCreatedBookmarkInGUI,
  createBookmarkWithParentId,
  isBookmarkCreatedWithApi,
} from './bookmark-create.js'
import {
  IS_BROWSER_CHROME,
  IS_BROWSER_FIREFOX,
} from '../constant/index.js'
import {
  NODE_ACTION,
  NodeTaskQueue,
} from '../api-low/nodeTaskQueue.js'
import {
  folderCreator,
  rootFolders,
  getFolderInOthers,
} from '../folder-creator-api/index.js'

const logBQ = makeLogFunction({ module: 'bookmarkQueue.js' })

let lastCreatedBkmId
let lastCreatedBkmTabId
let lastMovedBkmId


async function onCreateBookmark(task) {
  const { bookmarkId, node } = task
  logBQ('onCreateBookmark () 00', node)

  lastCreatedBkmId = bookmarkId
  lastCreatedBkmTabId = memo.activeTabId

  await afterUserCreatedBookmarkInGUI(node)
}

async function onMoveBookmark(task) {
  const { bookmarkId, node, moveInfo } = task
  const { oldIndex, index, oldParentId, parentId } = moveInfo
  const { url, title } = node

  const isBookmarkWasCreatedManually = (
    bookmarkId == lastCreatedBkmId
    && memo.activeTabId == lastCreatedBkmTabId
    && !isBookmarkCreatedWithApi({ parentId: oldParentId, url: node.url })
  )

  const bookmarkList = await chrome.bookmarks.search({ url: node.url });
  const isFirstBookmark = bookmarkList.length == 1
  const isMoveOnly = isBookmarkWasCreatedManually && isFirstBookmark && lastMovedBkmId != bookmarkId

  if (isMoveOnly) {
    await afterUserCreatedBookmarkInGUI(node)
  } else {
    let isReplaceMoveToCreate = false

    if (IS_BROWSER_CHROME) {
      const isChromeBookmarkManagerTabActive = !!memo.activeTabUrl && memo.activeTabUrl.startsWith('chrome://bookmarks');
      isReplaceMoveToCreate = !isChromeBookmarkManagerTabActive
    } else if (IS_BROWSER_FIREFOX) {
      const childrenList = await chrome.bookmarks.getChildren(parentId)
      const lastIndex = childrenList.length - 1
        // isReplaceMoveToCreate = index == lastIndex && settings[INTERNAL_VALUES.TAG_LIST_IS_OPEN]
      isReplaceMoveToCreate = index == lastIndex && url == memo.activeTabUrl
    }

    const unclassifiedFolderId = await folderCreator.findUnclassified()
    isReplaceMoveToCreate = isReplaceMoveToCreate && parentId !== unclassifiedFolderId

    if (isReplaceMoveToCreate) {
      await moveBookmarkIgnoreInController({ id: bookmarkId, parentId: oldParentId, index: oldIndex })
      await createBookmarkWithParentId({ parentId, url, title })
    }
  }

  lastMovedBkmId = bookmarkId
}

async function findBookmark({ url, parentId }) {
  const nodeList = await chrome.bookmarks.search({ url});
  const foundItem = nodeList.find((node) => node.parentId == parentId)

  return foundItem
}

async function onDeleteBookmark(task) {
  const { node, parentId } = task
  // console.log('onDeleteBookmark 00', node, parentId)

  // const { parentId: rootId, title } = await chrome.bookmarks.get(parentId)
  const [barFolder] = await chrome.bookmarks.get(parentId)
  // console.log('onDeleteBookmark 11', barFolder, rootFolders.BOOKMARKS_BAR_FOLDER_ID)

  if (barFolder.parentId === rootFolders.BOOKMARKS_BAR_FOLDER_ID) {
    const otherFolder = await getFolderInOthers(barFolder.title)
    // console.log('onDeleteBookmark 22', otherFolder)

    if (otherFolder) {
      const bookmark = await findBookmark({ url: node.url, parentId: otherFolder.id })
      // console.log('onDeleteBookmark 33', bookmark)

      if (bookmark) {
        // console.log('onDeleteBookmark 44', bookmark)
        await removeBookmark(bookmark.id)
      }
    }
  }
}

async function bookmarkQueueRunner(task) {
  // logBQ('bookmarkQueueRunner 00', task)
  let isCallUpdateActiveTab = true

  switch (task.action) {
    case NODE_ACTION.CREATE: {
      await onCreateBookmark(task)
      break
    }
    case NODE_ACTION.MOVE: {
      const { moveInfo } = task
      const { oldParentId, parentId } = moveInfo
      isCallUpdateActiveTab = (parentId !== oldParentId)

      if (parentId !== oldParentId) {
        await onMoveBookmark(task)
      }

      break
    }
    // case NODE_ACTION.CHANGE: {
    //   break
    // }
    case NODE_ACTION.DELETE: {
      onDeleteBookmark(task)
      break
    }
  }

  if (isCallUpdateActiveTab) {
    updateActiveTab({
      debugCaller: `bookmarks.on ${task.action}`
    });
  }
}

export const bookmarkQueue = new NodeTaskQueue(bookmarkQueueRunner)
