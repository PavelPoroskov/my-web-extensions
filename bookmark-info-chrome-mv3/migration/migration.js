import {
  DATA_FORMAT,
  INTERNAL_VALUES,
} from '../constant/index.js'
import {
  getOptions,
  setOptions,
} from '../api-low/index.js'
import { migration20250520 } from './migration20250520.js'
import { migration20250706 } from './migration20250706.js'
import { migration20260104 } from './migration20260104.js'
import { migration20260105 } from './migration20260105.js'
import { migration20260215 } from './migration20260215.js'
import { migration20261201 } from './migration20261201.js'

const migrationList = [
  migration20250520,
  migration20250706,
  migration20260104,
  migration20260105,
  migration20260215,
  migration20261201,
]

export async function runMigrations() {
  let actualFormat

  const savedObj = await getOptions([
    INTERNAL_VALUES.DATA_FORMAT,
  ]);

  if (savedObj[INTERNAL_VALUES.DATA_FORMAT] == DATA_FORMAT) {
    return
  }

  actualFormat = savedObj[INTERNAL_VALUES.DATA_FORMAT]

  const selectedMigrationList = migrationList
    .filter(Boolean)
    .filter(a => actualFormat < a.dataFormatVersion)
    .sort((a,b) => a.dataFormatVersion - b.dataFormatVersion)
  // console.log('selectedMigrationList', selectedMigrationList.map(({dataFormatVersion}) => dataFormatVersion))

  await selectedMigrationList.reduce(
    (promiseChain, migration) => promiseChain.then(
      async () => {
        if (actualFormat < migration.dataFormatVersion) {
          await migration.runMigration()
          console.log(`Migration ${migration.dataFormatVersion} done`)

          actualFormat = migration.dataFormatVersion
          await setOptions({
            [INTERNAL_VALUES.DATA_FORMAT]: migration.dataFormatVersion,
          })
        }
      }
    ),
    Promise.resolve(),
  );
}
