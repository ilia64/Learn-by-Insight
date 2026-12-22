import {DatabaseSync, backup} from 'node:sqlite';
import {mkdtemp, copyFile, rm} from 'node:fs/promises';
import {constants} from 'node:fs';
const dir=await mkdtemp('/tmp/course-');
const db=new DatabaseSync('/data/portal.sqlite',{readOnly:true});
try {
  await backup(db,dir+'/copy.sqlite');
  await copyFile(dir+'/copy.sqlite',dir+'/restore.sqlite');
  const restored=new DatabaseSync(dir+'/restore.sqlite',{readOnly:true});
  if(restored.prepare('PRAGMA integrity_check').get().integrity_check!=='ok' ||
     restored.prepare('SELECT MAX(version) AS version FROM schema_versions').get().version!==1)
    throw Error('Restore check failed');
  restored.close();
  const file='/data/snapshot-'+Date.now()+'.sqlite';
  await copyFile(dir+'/copy.sqlite',file,constants.COPYFILE_EXCL);
  console.log(file);
} finally {
  db.close();
  await rm(dir,{recursive:true});
}
