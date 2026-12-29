
import { constants, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../backend/.env.example', import.meta.url));
const target = fileURLToPath(new URL('../backend/.env', import.meta.url));

try {
  copyFileSync(source, target, constants.COPYFILE_EXCL);
  console.log('Created backend/.env');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('backend/.env already exists, left unchanged');
}
