import {
  getTitleDetails,
  getTitleWithDirectives,
} from '../folder-title/index.js';
import {
  updateFolderIgnoreInController,
} from '../bookmark-controller-api/index.js'
import {
  traverseTreeRecursively,
} from '../bookmark-tree/index.js'

export function isOldTopFolder(folderName) {
  const name = folderName.trim().toLowerCase()

  return name.startsWith('todo')
    || name.startsWith('source')
    || name.startsWith('list') || name.endsWith('list')
    // || name.endsWith('#top')
}

function fromOldTopFolderToNew(title) {
  const {
    onlyTitle,
    objDirectives,
  } = getTitleDetails(title)

  objDirectives['top'] = ''

  return getTitleWithDirectives({ onlyTitle, objDirectives })
}

async function runMigration20260104() {
  // dated folder new format: #o:

  const renameList = []

  async function onFolder({ folder, level }) {
    if (level < 2) {
      return
    }

    if (isOldTopFolder(folder.title)) {
      renameList.push({
        id: folder.id,
        title: fromOldTopFolderToNew(folder.title),
      })
    }
  }

  await traverseTreeRecursively({ onFolder })

  await renameList.reduce(
    (promiseChain, { id, title }) => promiseChain.then(
      () => updateFolderIgnoreInController({ id,  title })
    ),
    Promise.resolve(),
  );
}

export const migration20260104 = {
  dataFormatVersion: 20260104,
  runMigration: runMigration20260104,
}
