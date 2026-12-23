import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeDatabaseBackup } from './backup.js';

async function main(): Promise<void> {
  const dataDir = process.env.DATA_DIR ?? '/var/lib/ceki';
  const backupDir = process.env.BACKUP_DIR ?? '/var/backups/ceki';
  const db = new DatabaseSync(resolve(dataDir, 'ceki.sqlite3'));
  try {
    db.exec('PRAGMA busy_timeout = 5000;');
    const destination = await writeDatabaseBackup(db, backupDir);
    console.log(`Database backup written: ${destination}`);
  } finally {
    db.close();
  }
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  void main().catch((error: unknown) => {
    console.error('Database backup failed.', error);
    process.exitCode = 1;
  });
}
