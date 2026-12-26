
import {
  getFolderInOthers,
} from '../folder-creator-api/index.js'
import {
  updateFolderIgnoreInController,
} from '../bookmark-controller-api/index.js'

//zz-bookmark-info--unclassified -> '@ unclassified'
async function runMigration20261201() {
  const oldTitle = 'zz-bookmark-info--unclassified'
  const newTitle = '@ unclassified'

  const folder = await getFolderInOthers(oldTitle)

  if (folder) {
    await updateFolderIgnoreInController({ id: folder.id,  title: newTitle })
  }
}

export const migration20261201 = {
  dataFormatVersion: 20261201,
  runMigration: runMigration20261201,
}

