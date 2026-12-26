import {
  addFieldsToBookmarkList,
} from './bookmark-search-add-fields.js'
import {
  formatColorDirectiveValue,
} from '../shared/color.js'

export async function getDirectBookmarkList({ url, isShowTitle }) {
  // TODO feature use
  if (url.startsWith('chrome:') || url.startsWith('about:')) {
    return []
  }

  const bookmarkList = await chrome.bookmarks.search({ url });
  const listWithTemplate = await addFieldsToBookmarkList(bookmarkList, ['path'])

  const selectedBookmarkList = listWithTemplate
    .filter(({ parentTitle }) => !(parentTitle.endsWith(' #top') || parentTitle.includes(' #top ')))
    .map((bookmark) => {
      const bkmData = {
        id: bookmark.id,
        parentId: bookmark.parentId,
        parentTitle: bookmark.parentTitleOnly == 'yyyy-@State' ? bookmark.title : bookmark.parentTitleOnly,
        parentColor: formatColorDirectiveValue(bookmark.color),
        icon: bookmark.icon,
        path: bookmark.path,
        templateId: bookmark.templateId,
        templateTitle: bookmark.templateTitle,
        onlyTitle: bookmark.onlyTitle,
        isInternal: bookmark.isInternal || bookmark.parentTitleOnly == 'yyyy-@State',
      }

      if (isShowTitle) {
        bkmData['title'] = bookmark.title
      }

      return bkmData
    });

  return selectedBookmarkList
}
