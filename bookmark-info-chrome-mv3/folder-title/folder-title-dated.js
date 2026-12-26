import {
  getTitleDetails,
  getTitleWithDirectives,
} from './folder-title-directives.js'
import {
  DATED_TEMPLATE_VISITED,
  DATED_TEMPLATE_OPENED,
  DATED_TEMPLATE_DONE,
} from './folder-title-special.js';

const datedTemplatesInDatedRootServiceSet = new Set([
  DATED_TEMPLATE_VISITED,
  DATED_TEMPLATE_OPENED,
  DATED_TEMPLATE_DONE
])

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric'})
const futureDate = new Date('01/01/2125')
const oneDayMs = 24*60*60*1000

// const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
// const weekdaySet = new Set(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
// export const isWeekday = (str) => weekdaySet.has(str)

const inRange = ({ n, from, to }) => {
  if (!Number.isInteger(n)) {
    return false
  }

  if (from != undefined && !(from <= n)) {
    return false
  }

  if (to != undefined && !(n <= to)) {
    return false
  }

  return true
}

export const isDate = (str) => {
  const partList = str.split('-')

  if (!(partList.length == 3)) {
    return false
  }

  const D = parseInt(partList.at(-3), 10)
  const M = parseInt(partList.at(-2), 10)
  const Y = parseInt(partList.at(-1), 10)

  return inRange({ n: D, from: 1, to: 31 }) && inRange({ n: M, from: 1, to: 12 }) && inRange({ n: Y, from: 2025 })
}

export function isDatedFolderTemplate(folderTitle) {
  const { onlyTitle, objDirectives }  = getTitleDetails(folderTitle)

  return objDirectives['@D'] !== undefined && 0 < onlyTitle.length
}

export function getNewDatedTitle(datedTemplate) {
  const { onlyTitle }  = getTitleDetails(datedTemplate)
  const fixedPart = onlyTitle

  const today = new Date()
  const sToday = dateFormatter.format(today).replaceAll('/', '-')

  const days = Math.floor((futureDate - today)/oneDayMs)
  const order = new Number(days).toString(36).padStart(3,'0')

  const objDirectives = { '#o': order }

  return getTitleWithDirectives({
    onlyTitle: `${fixedPart} ${sToday}`,
    objDirectives
  })
}
export function getNewDatedTitleSimple(datedTemplate) {
  const { onlyTitle }  = getTitleDetails(datedTemplate)
  const fixedPart = onlyTitle

  const today = new Date()
  const sToday = dateFormatter.format(today).replaceAll('/', '-')

  return `${fixedPart} ${sToday}`
}

export const getDateFromDatedTitle = (title) => {
  const { onlyTitle }  = getTitleDetails(title)
  const partList = onlyTitle.split(' ')
  const strDDMMYYYY = partList.at(-1)

  return strDDMMYYYY.split('-').toReversed().join('')
}

export function compareDatedTitle(a,b) {
  const { onlyTitle: onlyTitleA, objDirectives: objDirectivesA }  = getTitleDetails(a)
  const orderA = objDirectivesA['#o']

  const { onlyTitle: onlyTitleB, objDirectives: objDirectivesB }  = getTitleDetails(b)
  const orderB = objDirectivesB['#o']

  return (orderA || '').localeCompare(orderB || '') || (onlyTitleA || '').localeCompare(onlyTitleB || '')
}

export function makeCompareDatedTitleWithFixed(a) {
  const { onlyTitle: onlyTitleA, objDirectives: objDirectivesA }  = getTitleDetails(a)
  const orderA = objDirectivesA['#o']

  return function compareDatedTitleWithFixed(b) {
    const { onlyTitle: onlyTitleB, objDirectives: objDirectivesB }  = getTitleDetails(b)
    const orderB = objDirectivesB['#o']

    return (orderA || '').localeCompare(orderB || '') || (onlyTitleA || '').localeCompare(onlyTitleB || '')
  }
}

export function isDatedFolderTitle(str) {
  const { onlyTitle, objDirectives }  = getTitleDetails(str)
  const partList = onlyTitle.split(' ')

  if (!!objDirectives['#o'] && !(2 <= partList.length)) {
    return false
  }

  return isDate(partList.at(-1))
}

export function isDatedTitleForTemplate({ title, template }) {
  if (!isDatedFolderTemplate(template)) {
    return false
  }
  if (!isDatedFolderTitle(title)) {
    return false
  }

  const { onlyTitle: onlyTitleTitle }  = getTitleDetails(title)
  const fixedPartFromTitle = onlyTitleTitle.split(' ').slice(0, -1).join(' ')

  const { onlyTitle: onlyTitleTemplate }  = getTitleDetails(template)
  const fixedPartFromTemplate = onlyTitleTemplate

  return fixedPartFromTitle == fixedPartFromTemplate
}

export function getDatedTemplate(title) {
  const { onlyTitle }  = getTitleDetails(title)
  const fixedPartFromTitle = onlyTitle.split(' ').slice(0, -1).join(' ')

  return `${fixedPartFromTitle} @D`
}

export function isDatedServiceTitle(title) {
  const datedTemplate = getDatedTemplate(title)

  return datedTemplatesInDatedRootServiceSet.has(datedTemplate)
}

export function isVisitedDatedTemplate(templateTitle) {
  return templateTitle == DATED_TEMPLATE_VISITED
    || templateTitle == DATED_TEMPLATE_OPENED
}

export function isVisitedDatedTitle(title) {
  return (
    (title.startsWith('visited ') && isDatedTitleForTemplate({ title, template: DATED_TEMPLATE_VISITED }))
    || (title.startsWith('opened ') && isDatedTitleForTemplate({ title, template: DATED_TEMPLATE_OPENED }))
  )
}

export const getTitleForPattern = (title) => {
  let result

  if (isDatedFolderTitle(title)) {
    const datedTemplate = getDatedTemplate(title)
    result = getTitleDetails(datedTemplate).onlyTitle
  } else {
    result = getTitleDetails(title).onlyTitle
  }

  return result
}
