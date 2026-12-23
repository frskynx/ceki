import { randomUUID } from 'node:crypto';
import { chmod, mkdir, readdir, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

const BACKUP_RETENTION = 7;

function backupName(now: number): string {
  const stamp = new Date(now).toISOString().replaceAll(':', '').replaceAll('-', '').replaceAll('.', '');
  return `ceki-${stamp}.sqlite3`;
}

export async function writeDatabaseBackup(db: DatabaseSync, backupDir: string, now = Date.now()): Promise<string> {
  await mkdir(backupDir, { recursive: true, mode: 0o700 });
  await chmod(backupDir, 0o700);
  const destination = join(backupDir, backupName(now));
  const temporary = join(backupDir, `.ceki-${randomUUID()}.tmp`);
  const escapedPath = temporary.replaceAll("'", "''");

  try {
    db.exec(`VACUUM INTO '${escapedPath}'`);
    await chmod(temporary, 0o600);
    await rename(temporary, destination);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }

  const backups = (await readdir(backupDir))
    .filter((entry) => /^ceki-\d{8}T\d{9}Z\.sqlite3$/.test(entry))
    .sort()
    .reverse();
  for (const oldBackup of backups.slice(BACKUP_RETENTION)) {
    await rm(join(backupDir, oldBackup), { force: true });
  }
  return destination;
}
