import { readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

const adres = process.env.DATABASE_URL;
if (!adres) {
  console.error('Brak DATABASE_URL w pliku .env.local.');
  process.exit(1);
}
const schemat = await readFile(new URL('../schema.sql', import.meta.url), 'utf8');
await neon(adres).query(schemat);
console.log('Tabela "spotkania" jest gotowa.');
