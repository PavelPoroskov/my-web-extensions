import { isCorrectColorDirectiveValue, isCorrectIconDirectiveValue } from '../shared/color.js'

export function getTitleDetails(title) {
  const partList = title
    .split(' ')
    .filter(Boolean)

  const objDirectives = {}
  let i = partList.length - 1

  while (-1 < i) {
    const lastWord = partList[i]
    const isDirective = lastWord.startsWith('#') || lastWord.startsWith('@')

    if (!isDirective) {
      break
    }

    const directive = lastWord
    const [directiveName, ...restDirectiveValue] = directive.split(':')
    const directiveValue = restDirectiveValue.join(':')

    let value

    switch (directiveName) {
      case '@D': {
        value = ''
        break
      }
      case '@Q': {
        value = ''
        break
      }
      case '#top': {
        value = ''
        break
      }
      // case '#color':
      case '#c': {
        if (isCorrectColorDirectiveValue(directiveValue)) {
          value = directiveValue
        }
        break
      }
      case '#i': {
        if (isCorrectIconDirectiveValue(directiveValue)) {
          value = directiveValue
        }
        break
      }
      // case '#order':
      case '#o': {
        value = directiveValue
        break
      }
      // case 'g':
      // case 'group': {
      //   value = directiveValue
      //   break
      // }
    }

    if (directiveName !== undefined && value !== undefined) {
      objDirectives[directiveName] = value;
    }

    i = i - 1
  }

  const wordList = partList.slice(0, i+1)
  const onlyTitle = wordList.join(' ')

  return {
    onlyTitle,
    objDirectives,
  }
}

export function isTitleHasDirectives(title) {
  const { objDirectives } = getTitleDetails(title)

  return 0 < Object.keys(objDirectives).length
}

export function getTitleWithDirectives({ onlyTitle, objDirectives }) {
  const objFilteredDirectives = Object.assign({}, objDirectives)

  const statsDateStr = objFilteredDirectives['@D'] !== undefined ? `@D` : undefined
  delete objFilteredDirectives['@D']

  const statsQuantityStr = objFilteredDirectives['@Q'] !== undefined ? `@Q` : undefined
  delete objFilteredDirectives['@Q']

  const orderValue = objFilteredDirectives['#o']
  delete objFilteredDirectives['#o']
  const orderStr = orderValue && `#o:${orderValue}`

  const strDirectives = Object.entries(objFilteredDirectives)
    .toSorted((a,b) => a[0].localeCompare(b[0]))
    .map(([key,value]) => (value ? `${key}:${value}` : `${key}`))
    .join(' ')

  return [onlyTitle, statsDateStr, statsQuantityStr, orderStr, strDirectives].filter(Boolean).join(' ')
}

export function isChangesInDirectives({ oldDirectives, newDirectives }) {
  for (const key in newDirectives) {

    if (!(key in oldDirectives)) {
      return true
    }

    if (oldDirectives[key] != newDirectives[key]) {
      return true
    }
  }

  return false
}

export function mergeFolderTitle({ oldTitle, newTitle }) {
  const {
    onlyTitle: oldOnlyTitle,
    objDirectives: objOldDirectives,
  } = getTitleDetails(oldTitle)

  const {
    onlyTitle: newOnlyTitle,
    objDirectives: objNewDirectives,
  } = getTitleDetails(newTitle)

  const oldBigLetterN = oldOnlyTitle.replace(/[^A-Z]+/g, "").length
  const newBigLetterN = newOnlyTitle.replace(/[^A-Z]+/g, "").length

  const oldDashN = oldOnlyTitle.replace(/[^-]+/g,"").length
  const newDashN = newOnlyTitle.replace(/[^-]+/g,"").length

  const isUseNewTitle = oldBigLetterN < newBigLetterN || newDashN < oldDashN
  const actualOnlyTitle = isUseNewTitle ? newOnlyTitle : oldOnlyTitle

  const hasChangesInDirectives = isChangesInDirectives({ oldDirectives: objOldDirectives, newDirectives: objNewDirectives })

  if (hasChangesInDirectives || isUseNewTitle) {
    const objSumDirectives = Object.assign({}, objOldDirectives, objNewDirectives)
    const mergedTitle = getTitleWithDirectives({ onlyTitle: actualOnlyTitle, objDirectives: objSumDirectives })

    return mergedTitle
  }
}

export function makeIsTitleMatch({ title, normalizeFn = (str) => str }) {
  const onlyTitlePattern = getTitleDetails(title).onlyTitle
  const normalizedPattern = normalizeFn(onlyTitlePattern)
  // logFF('makeIsTitleMatch 00', title, onlyTitlePattern, normalizedPattern)

  return function isTitleMatch(testTitle) {
    const { onlyTitle }= getTitleDetails(testTitle)
    const normalizedTestTitle = normalizeFn(onlyTitle)

    return (normalizedTestTitle === normalizedPattern)
  }
}
