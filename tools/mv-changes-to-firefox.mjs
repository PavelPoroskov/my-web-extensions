import {
  createFileForFirefox,
  moveVersionToManifest,
} from './create-file-for-firefox.mjs'

await createFileForFirefox(
  [
    'constant/browser-specific.js',
    'constant/message-id.js',
    'constant/id.js',
    'constant/storage.api.config.js',
    'constant/log.api.config.js',
    'constant/url.api.config.js',
    'constant/index.js',

    'shared/bookmark-list.js',
    'shared/color.js',
    'api-low/common.js',
    'api-low/pluralize-rules.js',
    'api-low/pluralize.js',
    'api-low/log.api.js',
    'api-low/storage.api.js',
    'api-low/cache.js',
    'api-low/extraMap.js',
    'api-low/nodeTaskQueue.js',
    'api-low/index.js',

    'folder-title/folder-title-directives.js',
    'folder-title/folder-title-special.js',
    'folder-title/folder-title-dated.js',
    'folder-title/folder-title-normalize.js',
    'folder-title/index.js',

    'api-mid/extensionSettings.js', // dependencies: storage.api.js, log.api.js
    'api-mid/page.api.js',
    'api-mid/memo.js',
    'api-mid/browserStartTime.js',
      'folder-creator-api/root-folders.js',
    'api-mid/tagList-getRecent.js',
    'api-mid/tagList-highlight.js',
    'api-mid/tagList.js',
    'api-mid/index.js',

    'url-api/url-settings.js',
    'url-api/url-partial.js',
    'url-api/url-search-is.js',
    'url-api/clear-url.js',
    'url-api/url-search.js',
    'url-api/url-author.js',
    'url-api/url-is.js',
    'url-api/index.js',

    'bookmark-controller-api/ignoreBkmControllerApiActionSet.js',
    'bookmark-controller-api/folder-ignore.js',

    'folder-creator-api/find-folder.js',
    'folder-creator-api/folder-place.js',
    'folder-creator-api/folderCreator.js',
    'folder-creator-api/index.js',

    'bookmark-search/bookmark-search-add-fields.js',
    'bookmark-search/bookmark-search-author.js',
    'bookmark-search/bookmark-search-direct.js',
    'bookmark-search/bookmark-search-partial.js',
    'bookmark-search/index.js',

    'bookmark-controller-api/bookmark-ignore.js',
    'bookmark-controller-api/bookmark-dated.js',

    'api/urlEvents.js',
    'bookmark-controller-api/bookmark-create.js',
    'bookmark-controller-api/bookmark-state.js',

    'api/visited-urls.js',
    'api/init-extension.js',

    'api/history.api.js',
    'api/showAuthorBookmarks.js',
    'api/updateTab.js',
    'api/index.js',

    'bookmark-controller-api/bookmarkQueue.js',
    'bookmark-controller-api/folderQueue.js',
    'bookmark-controller-api/index.js',

    'bookmark-tree/traverseFolder.js',
    'bookmark-tree/mergeFolders.js',
    'bookmark-tree/moveNotDescriptiveFolders.js',
    'bookmark-tree/moveRootBookmarks.js',
    'bookmark-tree/folder-directives.js',
    'bookmark-tree/moveFolders.js',
    'bookmark-tree/removeDoubleBookmarks.js',
    'bookmark-tree/removeDoubleDatedBookmarks.js',
    'bookmark-tree/sortFolders.js',
    'bookmark-tree/updateBookmarks.js',
    'bookmark-tree/orderBookmarkTree.js',
    'bookmark-tree/index.js',

    'migration/migration.unit.js',
    'migration/migration20250520.js',
    'migration/migration20250706.js',
    'migration/migration20260104.js',
    'migration/migration20260105.js',
    'migration/migration20260215.js',
    'migration/migration20261201.js',
    'migration/migration.js',
    'migration/index.js',

    'command/addBookmark.js',
    'command/clearUrlInActiveTab.js',
    'command/closeDuplicateTabs.js',
    'command/sortTabsByTitle.js',
    'command/getUrlFromUrl.js',
    'command/moveToFlatFolderStructure.js',
    'command/toggleYoutubeHeader.js',
    'command/index.js',

    'controllers/bookmarks.controller.js',
    'controllers/commands.controller.js',
    'controllers/contextMenus.controller.js',
    'controllers/incoming-message.js',
    'controllers/runtime.controller.js',
    'controllers/storage.controller.js',
    'controllers/tabs.controller.js',
    'controllers/windows.controller.js',

    'bkm-info-sw.js',
  ],
  'background.js',
)

await createFileForFirefox(
  [
    'content-script.js',
  ],
  'content-script.js',
)

await createFileForFirefox(
  [
    'options/options.html',
  ],
  'options/options.html',
)
await createFileForFirefox(
  [
    'options/options.js',
  ],
  'options/options.js',
)
await createFileForFirefox(
  [
    'popup/popup.html',
  ],
  'popup/popup.html',
)
await createFileForFirefox(
  [
    'popup/popup.js',
  ],
  'popup/popup.js',
)

await createFileForFirefox(
  [
    'README.md',
  ],
  'README.md',
)

await moveVersionToManifest()
