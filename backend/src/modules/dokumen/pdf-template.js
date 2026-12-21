// src/modules/dokumen/pdf-template.js
// Templat HTML resmi LPPM STIKOM PGRI Banyuwangi:
// 1. Surat Tugas Penelitian (1 halaman, tabel tim) — PH-I
// 2. Surat Tugas Pengabdian Kepada Masyarakat + Lampiran SPPD & Visum (3 halaman) — PKM-I
// 3. Surat Keputusan (SK) dengan kop surat resmi STIKOM PGRI Banyuwangi.
// Di-render ke PDF lewat chromium sistem (puppeteer-core).

import fs from 'fs';
import path from 'path';

const PEJABAT_DEFAULT = {
  nama: 'Djuniharto, M.Kom',
  nikp: '073072.260671.19',
};

let cachedKopDataUri = null;
function getKopDataUri() {
  if (cachedKopDataUri !== null) return cachedKopDataUri;
  try {
    const filePath = path.join(process.cwd(), 'src/modules/dokumen/assets/kop-stikom.png');
    const buf = fs.readFileSync(filePath);
    cachedKopDataUri = `data:image/png;base64,${buf.toString('base64')}`;
  } catch {
    cachedKopDataUri = '';
  }
  return cachedKopDataUri;
}

function esc(val) {
  if (val == null) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TERBILANG_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function tanggalPanjang(d) {
  const t = d ? new Date(d) : new Date();
  if (Number.isNaN(t.getTime())) return tanggalPanjang(new Date());
  return `${t.getDate()} ${TERBILANG_BULAN[t.getMonth()]} ${t.getFullYear()}`;
}

const rupiah = (n) => (n == null ? '-' : 'Rp ' + Number(n).toLocaleString('id-ID', { minimumFractionDigits: 0 }));

function labelSumberDana(s) {
  if (!s) return 'Mandiri';
  const map = { INTERNAL: 'Internal (STIKOM PGRI Banyuwangi)', EKSTERNAL: 'Eksternal / Hibah', MANDIRI: 'Mandiri' };
  return map[s] || s;
}

function baseCss(kopUri) {
  const bgRule = kopUri
    ? `background-image: url("${kopUri}"); background-size: 210mm 297mm; background-repeat: no-repeat; background-position: top left;`
    : '';
  return `
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; color: #000; font-family: "Times New Roman", "Liberation Serif", serif; font-size: 11.5pt; line-height: 1.45; }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 36mm 22mm 26mm 22mm;
      position: relative;
      page-break-after: always;
      overflow: hidden;
      ${bgRule}
    }
    .page:last-child { page-break-after: auto; }

    .header-lppm {
      text-align: center;
      margin-bottom: 10px;
      padding-bottom: 6px;
      border-bottom: 2.5px double #000;
    }
    .header-lppm .l1 { font-size: 11.5pt; font-weight: 700; letter-spacing: 0.02em; }
    .header-lppm .l2 { font-size: 11.5pt; font-weight: 700; margin-top: 1px; }

    .judul-surat {
      text-align: center;
      font-size: 12.5pt;
      font-weight: 700;
      text-decoration: underline;
      text-transform: uppercase;
      margin: 12px 0 2px;
      letter-spacing: 0.02em;
    }
    .nomor-surat {
      text-align: center;
      font-size: 11pt;
      margin: 0 0 14px;
    }

    p.paragraf {
      margin: 0 0 10px;
      text-align: justify;
    }

    /* Tabel Tim Penelitian */
    table.tim {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0 12px;
      font-size: 10.5pt;
    }
    table.tim th, table.tim td {
      border: 1px solid #000;
      padding: 5px 7px;
      vertical-align: middle;
    }
    table.tim th {
      text-align: center;
      font-weight: 700;
      background: #f2f5f9;
    }
    table.tim td.c { text-align: center; }

    /* Daftar Pelaksana PKM (blok per orang) */
    .pelaksana-list { margin: 6px 0 10px 18px; }
    .pelaksana-item { margin-bottom: 8px; }
    table.kv {
      width: 100%;
      border-collapse: collapse;
      font-size: 11pt;
    }
    table.kv td {
      padding: 1.5px 4px;
      vertical-align: top;
    }
    table.kv td.lbl { width: 145px; }
    table.kv td.sep { width: 12px; text-align: center; }

    /* Detail kegiatan (Judul, Waktu, Tempat) */
    table.detail {
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0 12px;
      font-size: 11pt;
    }
    table.detail td { padding: 2.5px 4px; vertical-align: top; }
    table.detail td.lbl { width: 145px; font-weight: 400; }
    table.detail td.sep { width: 14px; text-align: center; }
    table.detail td.val { text-align: justify; }

    /* Tanda Tangan */
    table.ttd { width: 100%; margin-top: 18px; border-collapse: collapse; }
    table.ttd td { vertical-align: top; font-size: 11pt; }
    table.ttd td.kanan { width: 46%; text-align: left; }
    .ttd-space { height: 58px; }
    .ttd-nama { font-weight: 700; text-decoration: underline; }

    /* Tembusan */
    .tembusan { margin-top: 14px; font-size: 10pt; }
    .tembusan .tb-title { font-weight: 700; margin-bottom: 2px; }
    .tembusan ol { margin: 0 0 0 18px; padding: 0; }
    .tembusan li { margin: 1px 0; }

    /* SPPD Lampiran Header */
    .lampiran-meta {
      width: 68%;
      margin-left: auto;
      font-size: 9.5pt;
      margin-bottom: 8px;
      border-collapse: collapse;
    }
    .lampiran-meta td { padding: 1px 3px; vertical-align: top; white-space: nowrap; }

    .sppd-title {
      text-align: center;
      font-size: 12pt;
      font-weight: 700;
      margin: 6px 0 10px;
      line-height: 1.3;
    }

    table.sppd {
      width: 100%;
      border-collapse: collapse;
      font-size: 10pt;
      line-height: 1.35;
    }
    table.sppd td {
      border: 1px solid #000;
      padding: 4px 6px;
      vertical-align: top;
    }
    table.sppd td.no { width: 26px; text-align: center; font-weight: 700; }
    table.sppd td.field { width: 195px; }
    table.sppd td.sep { width: 12px; text-align: center; border-left: none; border-right: none; }

    /* Visum SPPD (Lampiran 2) */
    table.visum {
      width: 100%;
      border-collapse: collapse;
      font-size: 9pt;
      line-height: 1.3;
    }
    table.visum td {
      border: 1px solid #000;
      padding: 5px 7px;
      vertical-align: top;
      width: 50%;
    }
    .visum-sp { height: 34px; }
    .visum-nama { font-weight: 700; text-decoration: underline; }
    .catatan-visum { margin-top: 8px; font-size: 9.5pt; }

    /* Tabel SK */
    table.rinci { width: 100%; border-collapse: collapse; margin: 10px 0 14px; font-size: 10.5pt; }
    table.rinci th, table.rinci td { border: 1px solid #000; padding: 5px 8px; text-align: left; vertical-align: top; }
    table.rinci th { width: 32%; background: #f2f5f9; font-weight: 700; }
  `;
}

function wrapHtml(title, pagesHtml) {
  const kopUri = getKopDataUri();
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <style>${baseCss(kopUri)}</style>
</head>
<body>${pagesHtml}</body>
</html>`;
}

function headerLppm() {
  return `<div class="header-lppm">
    <div class="l1">LEMBAGA PENELITIAN DAN PENGABDIAN KEPADA MASYARAKAT</div>
    <div class="l2">STIKOM PGRI BANYUWANGI</div>
  </div>`;
}

/**
 * 1. SURAT TUGAS PENELITIAN (PH-I) — 1 halaman, daftar tim dalam tabel.
 */
export function templateStPenelitian(d) {
  const pejabatNama = d.pejabatNama || PEJABAT_DEFAULT.nama;
  const pejabatNikp = d.pejabatNikp || PEJABAT_DEFAULT.nikp;

  const anggotaRows = [];
  anggotaRows.push({
    nama: d.ketuaNama || '-',
    id: d.ketuaNidn || '-',
    prodi: d.prodiNama || d.prodi || '-',
    peran: 'Ketua',
  });

  let idxAnggota = 1;
  for (const a of d.anggota || []) {
    anggotaRows.push({
      nama: a.nama || '-',
      id: a.nidn || '-',
      prodi: a.prodi || d.prodiNama || d.prodi || '-',
      peran: `Anggota ${idxAnggota++}`,
    });
  }
  for (const m of d.anggotaMahasiswa || []) {
    anggotaRows.push({
      nama: m.nama || '-',
      id: m.nim || '-',
      prodi: m.prodi || d.prodiNama || d.prodi || '-',
      peran: `Anggota ${idxAnggota++}`,
    });
  }

  const waktu = d.waktuPelaksanaan || d.periode || '-';
  const tempat = d.tempat || 'Banyuwangi';

  const page1 = `<div class="page">
    ${headerLppm()}
    <div class="judul-surat">SURAT TUGAS PENELITIAN</div>
    <div class="nomor-surat">No. ${esc(d.nomorSt || '-')}</div>

    <p class="paragraf">Sehubungan dengan kewajiban untuk melaksanakan kegiatan Tri Dharma Perguruan Tinggi bagi dosen-dosen di lingkungan Sekolah Tinggi Ilmu Komputer PGRI Banyuwangi, maka dengan ini Kabag. LPPM STIKOM PGRI Banyuwangi memberikan tugas kepada :</p>

    <table class="tim">
      <thead>
        <tr>
          <th style="width: 34px;">No</th>
          <th>Nama</th>
          <th style="width: 115px;">NIDN/NIM</th>
          <th style="width: 145px;">Prodi</th>
          <th style="width: 85px;">Peran</th>
        </tr>
      </thead>
      <tbody>
        ${anggotaRows.map((r, i) => `
          <tr>
            <td class="c">${i + 1}</td>
            <td>${esc(r.nama)}</td>
            <td class="c">${esc(r.id)}</td>
            <td>${esc(r.prodi)}</td>
            <td class="c">${esc(r.peran)}</td>
          </tr>`).join('')}
      </tbody>
    </table>

    <p class="paragraf">Untuk melaksanakan kegiatan penelitian dengan :</p>
    <table class="detail">
      <tr><td class="lbl">Judul</td><td class="sep">:</td><td class="val"><b>${esc(d.judul || '-')}</b></td></tr>
      <tr><td class="lbl">Waktu</td><td class="sep">:</td><td class="val">${esc(waktu)}</td></tr>
      <tr><td class="lbl">Tempat</td><td class="sep">:</td><td class="val">${esc(tempat)}</td></tr>
    </table>

    <p class="paragraf">Demikian surat tugas ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>

    <table class="ttd">
      <tr>
        <td></td>
        <td class="kanan">
          <div>Banyuwangi, ${esc(tanggalPanjang(d.tanggalTerbit))}</div>
          <div>Kabag. LPPM</div>
          <div>STIKOM PGRI Banyuwangi</div>
          <div class="ttd-space"></div>
          <div class="ttd-nama">${esc(pejabatNama)}</div>
          <div>NIKP. ${esc(pejabatNikp)}</div>
        </td>
      </tr>
    </table>

    <div class="tembusan">
      <div class="tb-title">Tembusan:</div>
      <ol>
        <li>Ketua STIKOM PGRI Banyuwangi</li>
        <li>Wakil Ketua I STIKOM PGRI Banyuwangi</li>
        <li>Arsip</li>
      </ol>
    </div>
  </div>`;

  return wrapHtml(`Surat Tugas Penelitian - ${d.nomorSt || ''}`, page1);
}

/**
 * 2. SURAT TUGAS PENGABDIAN KEPADA MASYARAKAT (PKM-I) + SPPD (2 lembar) — 3 halaman.
 */
export function templateStPengabdian(d) {
  const pejabatNama = d.pejabatNama || PEJABAT_DEFAULT.nama;
  const pejabatNikp = d.pejabatNikp || PEJABAT_DEFAULT.nikp;

  const waktu = d.waktuPelaksanaan || d.periode || '-';
  const tempat = d.tempat || 'Banyuwangi';
  const alamatTujuan = d.alamatTujuan || tempat;
  const transportasi = d.transportasi || 'Umum / pribadi';
  const keteranganLain = d.keteranganLain || '-';

  const dosenList = [
    { nama: d.ketuaNama || '-', nidn: d.ketuaNidn || '-', prodi: d.prodiNama || d.prodi || '-' },
    ...(d.anggota || []).map((a) => ({
      nama: a.nama || '-',
      nidn: a.nidn || '-',
      prodi: a.prodi || d.prodiNama || d.prodi || '-',
    })),
  ];

  const mhsList = d.anggotaMahasiswa || [];

  const semuaAnggotaNama = [
    ...(d.anggota || []).map((a) => a.nama).filter(Boolean),
    ...mhsList.map((m) => `${m.nama} (${m.nim})`),
  ];

  // Halaman 1: Surat Tugas Pengabdian
  const page1 = `<div class="page">
    ${headerLppm()}
    <div class="judul-surat">SURAT TUGAS PENGABDIAN KEPADA MASYARAKAT</div>
    <div class="nomor-surat">No. ${esc(d.nomorSt || '-')}</div>

    <p class="paragraf">Sehubungan dengan kewajiban untuk melaksanakan kegiatan Tri Dharma Perguruan Tinggi bagi dosen-dosen di lingkungan Sekolah Tinggi Ilmu Komputer PGRI Banyuwangi, maka dengan ini LPPM STIKOM PGRI Banyuwangi memberikan tugas kepada:</p>

    <div class="pelaksana-list">
      ${dosenList.map((dsn) => `
        <div class="pelaksana-item">
          <table class="kv">
            <tr><td class="lbl">Nama</td><td class="sep">:</td><td>${esc(dsn.nama)}</td></tr>
            <tr><td class="lbl">NIDN</td><td class="sep">:</td><td>${esc(dsn.nidn)}</td></tr>
            <tr><td class="lbl">Prodi</td><td class="sep">:</td><td>${esc(dsn.prodi)}</td></tr>
          </table>
        </div>`).join('')}
      ${mhsList.map((mhs) => `
        <div class="pelaksana-item">
          <table class="kv">
            <tr><td class="lbl">Nama</td><td class="sep">:</td><td>${esc(mhs.nama)}</td></tr>
            <tr><td class="lbl">NIM</td><td class="sep">:</td><td>${esc(mhs.nim)}</td></tr>
          </table>
        </div>`).join('')}
    </div>

    <p class="paragraf">Untuk melaksanakan kegiatan pengabdian kepada masyarakat dengan:</p>
    <table class="detail">
      <tr><td class="lbl">Judul</td><td class="sep">:</td><td class="val"><b>${esc(d.judul || '-')}</b></td></tr>
      <tr><td class="lbl">Waktu pelaksanaan</td><td class="sep">:</td><td class="val">${esc(waktu)}</td></tr>
      <tr><td class="lbl">Tempat</td><td class="sep">:</td><td class="val">${esc(tempat)}</td></tr>
    </table>

    <p class="paragraf">Demikian surat tugas ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>

    <table class="ttd">
      <tr>
        <td></td>
        <td class="kanan">
          <div>Banyuwangi, ${esc(tanggalPanjang(d.tanggalTerbit))}</div>
          <div>Ketua LPPM</div>
          <div>STIKOM PGRI Banyuwangi</div>
          <div class="ttd-space"></div>
          <div class="ttd-nama">${esc(pejabatNama)}</div>
          <div>NIKP. ${esc(pejabatNikp)}</div>
        </td>
      </tr>
    </table>

    <div class="tembusan">
      <div class="tb-title">Tembusan:</div>
      <ol><li>Arsip</li></ol>
    </div>
  </div>`;

  // Halaman 2: SPPD Lembar ke-1
  const page2 = `<div class="page">
    <table class="lampiran-meta">
      <tr><td style="width: 145px;">Lampiran Surat Tugas Nomor</td><td style="width: 10px;">:</td><td>${esc(d.nomorSt || '-')}</td></tr>
      <tr><td>Lembar ke</td><td>:</td><td>1 (satu)</td></tr>
    </table>

    <div class="sppd-title">SURAT PENGANTAR PERJALANAN DINAS<br />(SPPD)</div>

    <table class="sppd">
      <tr>
        <td class="no">1</td>
        <td class="field">Pejabat pemberi perintah<br />Jabatan</td>
        <td>${esc(pejabatNama)}<br />Ketua LPPM</td>
      </tr>
      <tr>
        <td class="no">2</td>
        <td class="field">Nama Pelaksana<br />Jabatan</td>
        <td>${esc(d.ketuaNama || '-')}<br />Dosen</td>
      </tr>
      <tr>
        <td class="no">3</td>
        <td class="field">Maksud dan Tujuan Perjalanan Dinas</td>
        <td>Sebagai pelaksana pada kegiatan pengabdian kepada masyarakat dengan judul &ldquo;${esc(d.judul || '-')}&rdquo;</td>
      </tr>
      <tr>
        <td class="no">4</td>
        <td class="field">Transportasi</td>
        <td>${esc(transportasi)}</td>
      </tr>
      <tr>
        <td class="no">5</td>
        <td class="field">Tempat Berangkat<br />Tempat Tujuan</td>
        <td>STIKOM PGRI Banyuwangi<br />${esc(alamatTujuan)}</td>
      </tr>
      <tr>
        <td class="no">6</td>
        <td class="field">Lama Dinas/Tugas</td>
        <td>${esc(waktu)}</td>
      </tr>
      <tr>
        <td class="no">7</td>
        <td class="field">Anggota</td>
        <td>${semuaAnggotaNama.length ? esc(semuaAnggotaNama.join(', ')) : '-'}</td>
      </tr>
      <tr>
        <td class="no">8</td>
        <td class="field">Pembebanan Anggaran</td>
        <td>${esc(labelSumberDana(d.sumberDanaLabel))}</td>
      </tr>
      <tr>
        <td class="no">9</td>
        <td class="field">Keterangan lainnya</td>
        <td>${esc(keteranganLain)}</td>
      </tr>
    </table>

    <table class="ttd" style="margin-top: 22px;">
      <tr>
        <td></td>
        <td class="kanan">
          <div>Banyuwangi, ${esc(tanggalPanjang(d.tanggalTerbit))}</div>
          <div>Ketua LPPM</div>
          <div>STIKOM PGRI Banyuwangi</div>
          <div class="ttd-space"></div>
          <div class="ttd-nama">${esc(pejabatNama)}</div>
          <div>NIKP. ${esc(pejabatNikp)}</div>
        </td>
      </tr>
    </table>
  </div>`;

  // Halaman 3: Lembar Pengesahan / Visum SPPD (Lampiran ke-2)
  const visumRow = `
    <tr>
      <td>
        <div>Berangkat dari : STIKOM PGRI Banyuwangi</div>
        <div>Pada Tanggal &nbsp;: ..........................................</div>
        <div style="margin-top: 4px;">Mengetahui,</div>
        <div>Kabag LPPM,</div>
        <div class="visum-sp"></div>
        <div class="visum-nama">${esc(pejabatNama)}</div>
        <div>NIKP. ${esc(pejabatNikp)}</div>
      </td>
      <td>
        <div>Tiba di &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: ..........................................</div>
        <div>Pada Tanggal &nbsp;: ..........................................</div>
        <div style="margin-top: 14px;">Pejabat Pengesah</div>
        <div class="visum-sp"></div>
        <div>(......................................................)</div>
      </td>
    </tr>`;

  const page3 = `<div class="page">
    <table class="lampiran-meta">
      <tr><td style="width: 145px;">Lampiran Surat Tugas Nomor</td><td style="width: 10px;">:</td><td>${esc(d.nomorSt || '-')}</td></tr>
      <tr><td>Lampiran Ke</td><td>:</td><td>2 (dua)</td></tr>
    </table>

    <table class="visum">
      ${visumRow}
      ${visumRow}
      ${visumRow}
      ${visumRow}
      <tr>
        <td colspan="2" style="padding: 8px 10px;">
          <div style="font-weight: 700; margin-bottom: 4px;">Tiba kembali di STIKOM PGRI Banyuwangi</div>
          <div style="text-align: justify; margin-bottom: 8px;">Telah diperiksa dengan keterangan bahwa perjalanan tersebut di atas benar-benar dilakukan atas perintahnya dan semata-mata untuk kepentingan akademik dalam waktu yang sesingkat-singkatnya.</div>
          <div style="width: 48%; margin-left: auto;">
            <div>Mengetahui:</div>
            <div>Kabag LPPM,</div>
            <div>STIKOM PGRI Banyuwangi</div>
            <div class="visum-sp"></div>
            <div class="visum-nama">${esc(pejabatNama)}</div>
            <div>NIKP. ${esc(pejabatNikp)}</div>
          </div>
        </td>
      </tr>
    </table>

    <div class="catatan-visum"><b>Catatan lain-lain :</b></div>
  </div>`;

  return wrapHtml(`Surat Tugas PKM & SPPD - ${d.nomorSt || ''}`, page1 + page2 + page3);
}

/**
 * Dispatcher otomatis Surat Tugas (ST) berdasarkan jenis proposal:
 * - PENGABDIAN / KKN -> Surat Tugas PKM + SPPD (3 halaman)
 * - PENELITIAN       -> Surat Tugas Penelitian (1 halaman, tabel tim)
 */
export function templateSt(d) {
  if (d.jenis === 'PENGABDIAN' || d.jenis === 'KKN') {
    return templateStPengabdian(d);
  }
  return templateStPenelitian(d);
}

/** Surat Keputusan (SK) dengan kop resmi STIKOM PGRI Banyuwangi. */
export function templateSk(d) {
  const pejabatNama = d.pejabatNama || PEJABAT_DEFAULT.nama;
  const pejabatNikp = d.pejabatNikp || PEJABAT_DEFAULT.nikp;

  const page1 = `<div class="page">
    ${headerLppm()}
    <div class="judul-surat">SURAT KEPUTUSAN</div>
    <div class="nomor-surat">Nomor: <b>${esc(d.nomorSk ?? 'SK/LPPM/…/…')}</b></div>

    <p class="paragraf">Dalam rangka pelaksanaan program ${esc(d.jenisLabel)} Tahun ${esc(d.tahun)}, Lembaga Penelitian dan Pengabdian kepada Masyarakat STIKOM PGRI Banyuwangi menetapkan keputusan sebagai berikut:</p>

    <p class="paragraf"><b>MENETAPKAN :</b></p>
    <table class="rinci">
      <tr><th>Judul</th><td>${esc(d.judul || '-')}</td></tr>
      <tr><th>Jenis</th><td>${esc(d.jenisLabel || '-')}</td></tr>
      <tr><th>Ketua Pelaksana</th><td>${esc(d.ketuaNama || '-')} (NIDN. ${esc(d.ketuaNidn || '-')})</td></tr>
      <tr><th>Program Studi</th><td>${esc(d.prodi || '-')}</td></tr>
      <tr><th>Periode</th><td>${esc(d.periode || '-')}</td></tr>
      <tr><th>Sumber Dana</th><td>${esc(labelSumberDana(d.sumberDanaLabel))}</td></tr>
      <tr><th>Anggaran</th><td>${esc(rupiah(d.anggaran))}</td></tr>
      <tr><th>Tanggal Terbit</th><td>${esc(tanggalPanjang(d.tanggalTerbit))}</td></tr>
    </table>

    <p class="paragraf">Keputusan ini berlaku sejak tanggal ditetapkan dan dapat dipertanggungjawabkan secara hukum. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.</p>

    <table class="ttd">
      <tr>
        <td></td>
        <td class="kanan">
          <div>Banyuwangi, ${esc(tanggalPanjang(d.tanggalTerbit))}</div>
          <div>Ketua LPPM</div>
          <div>STIKOM PGRI Banyuwangi</div>
          <div class="ttd-space"></div>
          <div class="ttd-nama">${esc(pejabatNama)}</div>
          <div>NIKP. ${esc(pejabatNikp)}</div>
        </td>
      </tr>
    </table>
  </div>`;

  return wrapHtml(`Surat Keputusan - ${d.nomorSk || ''}`, page1);
}

export const JENIS_DOKUMEN = { SK: 'Surat Keputusan', ST: 'Surat Tugas' };
