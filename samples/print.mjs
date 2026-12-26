// Prints the sample receipts: PNG "photos" (their words also go in a PNG text chunk, which is all the stand-in reader
// can see) and plain-text PDFs. Run: node samples/print.mjs
import { writeFile } from 'node:fs/promises';
import { crc32 } from 'node:zlib';
import path from 'node:path';
import { chrome } from '../art/chrome.mjs';
import { SAMPLES } from './samples.mjs';

const here = import.meta.dirname;
const withText = (png, text) => {
  const data = Buffer.concat([Buffer.from('tEXtReceipt\0', 'latin1'), Buffer.from(text, 'latin1')]);
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length - 4);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(data) >>> 0);
  return Buffer.concat([png.subarray(0, 33), len, data, crc, png.subarray(33)]); // straight after the header
};
function pdf(text) {
  const esc = (s) => s.replace(/[\\()]/g, '\\$&');
  const body = `BT /F1 13 Tf 24 400 Td 19 TL\n${text.split('\n').map((l) => `(${esc(l)}) Tj T*`).join('\n')}\nET`;
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 360 440] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', `<< /Length ${body.length} >>\nstream\n${body}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>'];
  let out = '%PDF-1.4\n'; const at = [];
  objs.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  return Buffer.from(`${out}xref\n0 6\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer << /Size 6 /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`, 'latin1');
}

const c = await chrome();
try {
  const page = await c.page({ width: 420, height: 600, scale: 1 });
  await page.go('about:blank');
  for (const [i, s] of SAMPLES.entries()) {
    if (s.file === 'pdf') await writeFile(path.join(here, `${s.id}.pdf`), pdf(s.receipt));
    if (s.file !== 'png') continue;
    const [name, town, ...rest] = s.receipt.split('\n').map((l) => l.replace(/&/g, '&amp;'));
    await page.evaluate(`document.body.innerHTML=${JSON.stringify(`<style>body{margin:0;background:#7a4a2a repeating-linear-gradient(3deg,#0002 0 3px,#0000 3px 11px);height:600px;overflow:hidden}
      div{width:330px;margin:34px auto;padding:24px 20px;box-sizing:border-box;background:linear-gradient(97deg,#fffdf4,#ebe6d6 48%,#fffdf6 52%,#efeadb);transform:rotate(${(i % 5) - 2}deg);box-shadow:0 8px 18px #0008;font:15px/1.5 "Courier New",monospace;color:#2a2733;white-space:pre-wrap}
      h1{font-size:19px;line-height:1.15;text-align:center;margin:0}p{text-align:center;margin:4px 0 16px}</style><div><h1>${name}</h1><p>${town}</p>${rest.join('\n').replace(/(TOTAL.*)\n/, '--------------------------------\n$1\n\n')}</div>`)}`);
    await writeFile(path.join(here, `${s.id}.png`), withText(await page.shot({ format: 'png' }), s.receipt));
  }
} finally { await c.close(); }
