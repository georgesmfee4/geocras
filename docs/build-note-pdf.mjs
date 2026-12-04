/**
 * Fabrique le PDF d'une note, quelle qu'elle soit.
 *
 *   node docs/build-note-pdf.mjs note-mise-en-production.html GeoCras-Mise-en-production.pdf
 *
 * Même mécanique que `build-pdf.mjs`, dont ce fichier est la variante
 * paramétrée : les polices sont intégrées au fichier en base64 depuis
 * `node_modules/@expo-google-fonts` — ce sont exactement celles que
 * l'application embarque — puis Edge en mode sans interface imprime le
 * résultat. Aucune dépendance à installer.
 *
 * `build-pdf.mjs` reste tel quel : il porte la note des modes de service et son
 * nom de fichier en dur. Les deux scripts cohabiteront jusqu'à ce qu'une
 * troisième note justifie de fusionner.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const [source, output] = process.argv.slice(2);
if (!source || !output) {
  throw new Error('Usage : node docs/build-note-pdf.mjs <gabarit.html> <sortie.pdf>');
}

/** Les cinq graisses employées par les notes. */
const FONTS = [
  ['IBM Plex Sans', 400, 'ibm-plex-sans/400Regular/IBMPlexSans_400Regular.ttf'],
  ['IBM Plex Sans', 600, 'ibm-plex-sans/600SemiBold/IBMPlexSans_600SemiBold.ttf'],
  ['IBM Plex Sans', 700, 'ibm-plex-sans/700Bold/IBMPlexSans_700Bold.ttf'],
  ['IBM Plex Mono', 400, 'ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf'],
  ['IBM Plex Mono', 600, 'ibm-plex-mono/600SemiBold/IBMPlexMono_600SemiBold.ttf'],
];

function fontFaces() {
  return FONTS.map(([family, weight, path]) => {
    const file = join(root, 'node_modules', '@expo-google-fonts', path);
    if (!existsSync(file)) throw new Error(`Police introuvable : ${file}`);

    const data = readFileSync(file).toString('base64');
    return [
      '@font-face{',
      `font-family:'${family}';`,
      `font-weight:${weight};`,
      'font-style:normal;font-display:block;',
      `src:url(data:font/ttf;base64,${data}) format('truetype');`,
      '}',
    ].join('');
  }).join('\n');
}

/** Le premier Edge ou Chrome trouvé sur la machine. */
function browser() {
  const candidates = [
    `${process.env['ProgramFiles(x86)']}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${process.env.ProgramFiles}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${process.env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['ProgramFiles(x86)']}\\Google\\Chrome\\Application\\chrome.exe`,
  ];

  const found = candidates.find((path) => existsSync(path));
  if (!found) throw new Error('Ni Edge ni Chrome trouvé : impossible de produire le PDF.');
  return found;
}

const template = readFileSync(join(here, source), 'utf8');
if (!template.includes('/*FONTS*/')) throw new Error('Marqueur /*FONTS*/ absent du gabarit.');

const build = join(here, '.build');
mkdirSync(build, { recursive: true });

const html = join(build, basename(source));
const pdf = join(here, output);

writeFileSync(html, template.replace('/*FONTS*/', fontFaces()), 'utf8');

execFileSync(
  browser(),
  [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    `--print-to-pdf=${pdf}`,
    // Les polices sont dans le fichier, mais la mise en page attend malgré tout
    // un instant : un rendu lancé trop tôt sort avec les fontes de repli.
    '--virtual-time-budget=6000',
    `file:///${html.replace(/\\/g, '/')}`,
  ],
  { stdio: 'inherit' },
);

process.stdout.write(`\nPDF écrit : ${pdf}\n`);
