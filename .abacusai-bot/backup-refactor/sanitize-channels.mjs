#!/usr/bin/env node
/**
 * Saneador del catálogo de canales.
 *
 * Lee la base de datos Excel (src/constants/Voxel_TV_database.xlsx), aplica las
 * mismas reglas que valida el test (src/constants/channels.test.ts) y escribe el
 * resultado tanto en el Excel como en src/constants/channels.json, de modo que
 * el workflow de GitHub Actions (Excel -> JSON) sea idempotente.
 *
 * Reglas:
 *  - Descarta filas sin NOMBRE (filas vacías del Excel).
 *  - Recorta espacios de NOMBRE, LOGO y STREAM.
 *  - Vacía STREAM y LOGO de las fuentes que no son emisión autorizada
 *    (gists propios, proxies de terceros, listas IP:puerto, tokens ajenos).
 *  - El canal se conserva, pero sin stream: la app muestra "canal no disponible".
 *
 * Uso:
 *   node scripts/sanitize-channels.mjs           # informa, no escribe
 *   node scripts/sanitize-channels.mjs --write    # aplica los cambios
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const XLSX_PATH = path.join(root, 'src/constants/Voxel_TV_database.xlsx');
const JSON_PATH = path.join(root, 'src/constants/channels.json');

/** Fuentes que no son emisión autorizada del titular del canal. */
export const BLOCKED_SOURCE_PATTERNS = [
  { id: 'gist', re: /gist\.githubusercontent\.com|gist\.github\.com/i },
  { id: 'repo-propio', re: /ignac16\.github\.io\/voxel-tv-streams/i },
  { id: 'proxy', re: /streamhostingcdn|jmp2\.uk|mcquack|epg\.provider\.plex|X-Plex-Token/i },
  { id: 'puerto-abierto', re: /^https?:\/\/\d{1,3}(\.\d{1,3}){3}(:\d+)?\//i },
  { id: 'puerto-paso', re: /:\d{4,5}\// },
];

/** ¿Es una fuente que no podemos distribuir? */
export function isBlockedSource(url) {
  if (!url) return false;
  return BLOCKED_SOURCE_PATTERNS.some(({ re }) => re.test(url));
}

/** Limpia una fila del catálogo y devuelve la fila normalizada. */
export function sanitizeChannel(row) {
  const channel = {
    'Nº': Number(row['Nº']),
    NOMBRE: String(row.NOMBRE ?? '').trim(),
  };

  const logo = String(row.LOGO ?? '').trim();
  const stream = String(row.STREAM ?? '').trim();

  if (logo) channel.LOGO = logo;
  if (stream && !isBlockedSource(stream)) {
    channel.STREAM = stream;
  } else if (stream) {
    channel._blocked = stream;
  }

  return channel;
}

/** Sanea una lista completa de filas. */
export function sanitizeCatalog(rows) {
  const seen = new Set();
  const out = [];

  for (const row of rows) {
    const channel = sanitizeChannel(row);
    if (!channel.NOMBRE) continue;
    if (!Number.isFinite(channel['Nº']) || seen.has(channel['Nº'])) continue;
    seen.add(channel['Nº']);
    out.push(channel);
  }

  return out;
}

function main() {
  const write = process.argv.includes('--write');

  const workbook = XLSX.readFile(XLSX_PATH);
  const sheetName = workbook.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

  const cleaned = sanitizeCatalog(rows);

  const removedSources = cleaned.filter((c) => c._blocked);
  const removedRows = rows.length - cleaned.length;

  console.log(`Filas leídas:            ${rows.length}`);
  console.log(`Canales válidos:         ${cleaned.length}`);
  console.log(`Filas vacías descartadas: ${removedRows}`);
  console.log(`Streams retirados:       ${removedSources.length}`);

  for (const channel of removedSources) {
    console.log(`  - ${channel['Nº']} ${channel.NOMBRE}  (${channel._blocked.slice(0, 70)}…)`);
  }

  if (!write) {
    console.log('\nModo informe: no se ha escrito nada. Usa --write para aplicar.');
    return;
  }

  const output = cleaned.map(({ _blocked, ...channel }) => channel);

  // Excel: reescribimos la hoja con las filas limpias.
  const newSheet = XLSX.utils.json_to_sheet(output, {
    header: ['Nº', 'NOMBRE', 'LOGO', 'STREAM'],
  });
  const newWorkbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(newWorkbook, newSheet, sheetName);
  XLSX.writeFile(newWorkbook, XLSX_PATH);

  // JSON: mismo contenido, para que el workflow no reintroduzca lo retirado.
  fs.writeFileSync(JSON_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');

  console.log(`\nEscrito ${path.relative(root, XLSX_PATH)}`);
  console.log(`Escrito ${path.relative(root, JSON_PATH)}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
