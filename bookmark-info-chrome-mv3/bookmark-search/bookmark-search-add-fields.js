import {
  memo,
} from '../api-mid/index.js'
import {
  getTitleDetails,
  getDatedTemplate,
  isDatedFolderTitle,
  isVisitedDatedTemplate,
} from '../folder-title/index.js'
import {
  folderCreator,
} from '../folder-creator-api/folderCreator.js';
import {
  getBookmarkNodeList,
  getParentIdList,
} from '../shared/bookmark-list.js'

const getFullPath = (id) => {
  const path = [];

  let currentId = id;
  while (currentId) {
    const folder = memo.bkmFolderById.get(currentId);

    if (folder) {
      path.push(folder.title);
    }

    currentId = folder?.parentId;
  }

  return path.filter(Boolean).toReversed().concat('').join('/ ')
}

async function getParentFolderList(bookmarkList) {
  // parentIdList.length <= bookmarkList.length
  // for root folders parentIdList=[]
  const parentIdList = getParentIdList(bookmarkList)

  if (parentIdList.length === 0) {
    return []
  }

  const knownParentIdList = [];
  const unknownParentIdList = [];

  parentIdList.forEach((id) => {
    if (memo.bkmFolderById.has(id)) {
      knownParentIdList.push(id)
    } else {
      unknownParentIdList.push(id)
    }
  })

  const knownFolderList = knownParentIdList.map((id) => memo.bkmFolderById.get(id))

  const unknownFolderList = await getBookmarkNodeList(unknownParentIdList)

  unknownFolderList.forEach((folder) => {
    const {
      onlyTitle,
      objDirectives,
    } = getTitleDetails(folder.title)

    const folderInfo = {
      title: folder.title,
      titleOnly: onlyTitle,
      color: objDirectives['#c'],
      icon: objDirectives['#i'],
      parentId: folder.parentId,
      id: folder.id,
    }
    memo.bkmFolderById.add(folder.id,  folderInfo)
    knownFolderList.push(folderInfo)
  })

  return knownFolderList
}

async function getParentInfoRecursively(bookmarkList) {
  if (bookmarkList.length == 0) {
    return
  }

  const parentFolderList = await getParentFolderList(bookmarkList)
  await getParentInfoRecursively(parentFolderList)
}

// bookmarkList: [{ id, parentId }]
export async function addFieldsToBookmarkList(bookmarkList, addFieldList = []) {

  const addFieldMap = Object.fromEntries(
    addFieldList.map(field => [field, true])
  )

  const isAddFieldPath = addFieldMap['path']

  let resultBookmarkList = bookmarkList.map(bookmark => ({ ...bookmark }))

  const parentNodeList = await getParentFolderList(resultBookmarkList)

  const parentMap = {}
  const parentMapByTitle = {}

  parentNodeList.forEach((folder) => {
    parentMap[folder.id] = folder
    parentMapByTitle[folder.titleOnly] = parentMapByTitle[folder.titleOnly] || {}
    parentMapByTitle[folder.titleOnly].color = (folder.color || parentMapByTitle[folder.titleOnly]?.color)
    parentMapByTitle[folder.titleOnly].icon = (folder.icon || parentMapByTitle[folder.titleOnly]?.icon)
    // console.log('addFieldsToBookmarkList 11', folder.titleOnly,  folder.color, parentMapByTitle[folder.titleOnly]?.color,  (folder.color || parentMapByTitle[folder.titleOnly]?.color))
    // console.log('addFieldsToBookmarkList 22', folder.titleOnly,  parentMapByTitle[folder.titleOnly].color)
  })

  resultBookmarkList = resultBookmarkList
    .map((bookmark) => ({
      ...bookmark,
      parentTitle: parentMap[bookmark.parentId]?.title || '',
      parentTitleOnly: parentMap[bookmark.parentId]?.titleOnly || '',
      color: parentMapByTitle[parentMap[bookmark.parentId]?.titleOnly]?.color || '',
      icon: parentMapByTitle[parentMap[bookmark.parentId]?.titleOnly]?.icon || '',
    }))

  // console.log('addFieldsToBookmarkList() ')
  // console.log('addFieldsToBookmarkList() parentNodeList', parentNodeList)
  // console.log('addFieldsToBookmarkList() parentMap', parentMap)
  // console.log('addFieldsToBookmarkList() parentMapByTitle', parentMapByTitle)
  // console.log('addFieldsToBookmarkList() resultBookmarkList', resultBookmarkList)

  if (isAddFieldPath) {
    await getParentInfoRecursively(parentNodeList)

    for (const parentId in parentMap) {
      parentMap[parentId].path = parentMap[parentId].parentId && getFullPath(parentMap[parentId].parentId) || ''
    }

    resultBookmarkList = resultBookmarkList
      .map((bookmark) => ({
          path: parentMap[bookmark.parentId]?.path || '',
          ...bookmark
      }))
  }

  resultBookmarkList = resultBookmarkList.map((obj) => {
    if (isDatedFolderTitle(obj.parentTitle)) {
      const templateTitle=  getDatedTemplate(obj.parentTitle)

      return Object.assign({}, obj, {
        templateTitle,
        onlyTitle: getTitleDetails(templateTitle).onlyTitle,
      })
    }

    return obj
  })

  const templateTitleList = Array.from(
    new Set(
      resultBookmarkList
        .map(({ templateTitle }) => templateTitle)
        .filter(Boolean)
    )
  )

  const templateInfoList = await Promise.all(templateTitleList.map(
    (templateTitle) => folderCreator.createFolder(templateTitle)
      .then(({ id: templateId, color: templateColor, icon }) => ({ templateId, templateTitle, templateColor, icon }))
  ))

  const templateTitleMap = Object.fromEntries(
    templateInfoList.map(({ templateId, templateTitle, templateColor, icon }) => [templateTitle, { templateId, templateColor, icon }])
  )

  resultBookmarkList = resultBookmarkList.map((obj) => {

    const newObj = Object.assign({}, obj)

    if (newObj.parentTitleOnly == 'yyyy-@State') {
      newObj.parentTitleOnly = newObj.title
      newObj.isInternal = true
      newObj.isWf = true
    }

    if (obj.templateTitle) {
      newObj.templateId = templateTitleMap[newObj.templateTitle].templateId,
      newObj.color = templateTitleMap[newObj.templateTitle].templateColor || newObj.color
      newObj.icon = templateTitleMap[newObj.templateTitle].icon || newObj.icon
      newObj.isInternal = isVisitedDatedTemplate(newObj.templateTitle)
      newObj.isWf = true
    }

    return newObj
  })

  return resultBookmarkList.toSorted((a,b) => -((a.isWf ? 1: 0) - (b.isWf ? 1: 0)))
}

// addBookmarkParentTitle
//  ?use cache DONE
// addBookmarkFullPath
//  use cache DONE
//  only parent.parentId (do not parent) DONE
// addBookmarkTemplateTitle
//  ?use cache NO
// addBookmarkColor
//  TemplateTitle -> TemplateColor
//  ParentTemplate -> ParentColor
//  color: TemplateColor || ParentColor
//
//  field onlyTitle and title
// ?always get color? in cache
