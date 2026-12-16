// Busca Chrome o Edge instalado (Windows, macOS o Linux) y lo abre una sola vez para todas las capturas.
// Variable opcional en .env: NAVEGADOR=<ruta al ejecutable>.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function desdeEnv() {
  if (process.env.NAVEGADOR) return process.env.NAVEGADOR;
  const f = join(ROOT, '.env');
  if (!existsSync(f)) return null;
  const m = readFileSync(f, 'utf8').match(/^NAVEGADOR=(.+)$/m);
  return m ? m[1].trim() : null;
}

const CANDIDATOS = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  `${process.env.LOCALAPPDATA || ''}/Google/Chrome/Application/chrome.exe`,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
];

export function rutaNavegador() {
  const r = [desdeEnv(), ...CANDIDATOS].find((p) => p && existsSync(p));
  if (!r) throw new Error('No se encontró Chrome ni Edge. Instala Google Chrome o indica NAVEGADOR=<ruta> en .env.');
  return r;
}

export async function abrirNavegador() {
  const browser = await puppeteer.launch({
    executablePath: rutaNavegador(),
    headless: true,
    args: ['--hide-scrollbars', '--no-first-run', '--force-color-profile=srgb'],
  });
  const page = await browser.newPage();
  return {
    // Captura un archivo HTML a JPG (o PNG) del tamaño exacto.
    async capturar(htmlFile, salida, w, h, { tipo = 'jpeg', calidad = 93 } = {}) {
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      await page.screenshot({ path: salida, type: tipo, ...(tipo === 'jpeg' ? { quality: calidad } : {}), clip: { x: 0, y: 0, width: w, height: h } });
    },
    page,
    cerrar: () => browser.close(),
  };
}

// HTML -> PDF con el tamaño de página definido en el CSS (@page).
export async function imprimirPdf(htmlFile, salida) {
  const nav = await abrirNavegador();
  await nav.page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'networkidle0', timeout: 120000 });
  await nav.page.evaluate(() => document.fonts && document.fonts.ready);
  await nav.page.pdf({ path: salida, preferCSSPageSize: true, printBackground: true });
  await nav.cerrar();
}
