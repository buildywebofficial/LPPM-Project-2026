// tests/unit.test.mjs — Unit Testing formal (node:test) untuk Verifikasi Perangkat Lunak
// Menguji: (1) Finite State Machine Proposal, (2) Decision Table Tie-Breaker 9 kombinasi,
//          (3) Isolasi Keamanan Double-Blind Review.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  S,
  cekTransisi,
  STATUS_DAPAT_DIEDIT,
  STATUS_TERKUNCI,
  daftarTransisi,
} from '../src/modules/proposal/stateMachine.js';
import {
  REKOMENDASI,
  evaluateCombinedReviews,
  ringkasanBlind,
} from '../src/modules/review/tieBreaker.js';

describe('State Machine Proposal (Verifikasi Formal)', () => {
  it('mengizinkan DOSEN mengajukan DRAFT -> MENUNGGU_VERIFIKASI_ADMIN', () => {
    const r = cekTransisi({ dari: S.DRAFT, ke: S.MENUNGGU_ADMIN, roles: ['DOSEN'] });
    assert.equal(r.boleh, true);
  });

  it('menolak lompatan status ilegal DRAFT -> LOLOS', () => {
    const r = cekTransisi({ dari: S.DRAFT, ke: S.LOLOS, roles: ['ADMIN'] });
    assert.equal(r.boleh, false);
    assert.match(r.alasan, /tidak sah/i);
  });

  it('menolak DOSEN melakukan verifikasi tahap ADMIN', () => {
    const r = cekTransisi({ dari: S.MENUNGGU_ADMIN, ke: S.MENUNGGU_KAPRODI, roles: ['DOSEN'] });
    assert.equal(r.boleh, false);
    assert.match(r.alasan, /khusus role/i);
  });

  it('mengizinkan urutan berjenjang ADMIN -> KAPRODI -> REVIEW', () => {
    assert.equal(
      cekTransisi({ dari: S.MENUNGGU_ADMIN, ke: S.MENUNGGU_KAPRODI, roles: ['ADMIN'] }).boleh,
      true
    );
    assert.equal(
      cekTransisi({ dari: S.MENUNGGU_KAPRODI, ke: S.MENUNGGU_REVIEW, roles: ['KAPRODI'] }).boleh,
      true
    );
  });

  it('mengizinkan DOSEN mengirim revisi kembali ke tahap asal (ADMIN / KAPRODI / REVIEW)', () => {
    assert.equal(cekTransisi({ dari: S.PERLU_REVISI, ke: S.MENUNGGU_ADMIN, roles: ['DOSEN'] }).boleh, true);
    assert.equal(cekTransisi({ dari: S.PERLU_REVISI, ke: S.MENUNGGU_KAPRODI, roles: ['DOSEN'] }).boleh, true);
    assert.equal(cekTransisi({ dari: S.PERLU_REVISI, ke: S.MENUNGGU_REVIEW, roles: ['DOSEN'] }).boleh, true);
  });

  it('mengunci status akhir (LOLOS, DITOLAK, SELESAI) agar tidak dapat diubah', () => {
    for (const statusAkhir of [S.LOLOS, S.DITOLAK, S.SELESAI]) {
      const r = cekTransisi({ dari: statusAkhir, ke: S.DRAFT, roles: ['ADMIN'] });
      assert.equal(r.boleh, false);
      assert.match(r.alasan, /bersifat akhir/i);
    }
  });

  it('hanya mengizinkan edit isi pada DRAFT dan PERLU_REVISI', () => {
    assert.equal(STATUS_DAPAT_DIEDIT.has(S.DRAFT), true);
    assert.equal(STATUS_DAPAT_DIEDIT.has(S.PERLU_REVISI), true);
    assert.equal(STATUS_TERKUNCI(S.MENUNGGU_KAPRODI), true);
    assert.equal(STATUS_TERKUNCI(S.MENUNGGU_REVIEW), true);
    assert.ok(daftarTransisi().length >= 8);
  });
});

describe('Tie-Breaker Review (Decision Table 9 Kombinasi)', () => {
  const mk = (r1, r2) => [
    { urutanReviewer: 1, rekomendasi: r1 },
    { urutanReviewer: 2, rekomendasi: r2 },
  ];

  it('TERIMA + TERIMA -> LOLOS tanpa rapat', () => {
    const h = evaluateCombinedReviews(mk(REKOMENDASI.TERIMA, REKOMENDASI.TERIMA));
    assert.equal(h.boleh, true);
    assert.equal(h.hasilKombinasi, 'TERIMA_TERIMA');
    assert.equal(h.statusTujuan, S.LOLOS);
    assert.equal(h.perluRapat, false);
  });

  it('semua kombinasi mengandung REVISI (5 kombinasi) -> PERLU_REVISI tanpa rapat', () => {
    const pasangan = [
      [REKOMENDASI.TERIMA, REKOMENDASI.REVISI],
      [REKOMENDASI.REVISI, REKOMENDASI.TERIMA],
      [REKOMENDASI.REVISI, REKOMENDASI.REVISI],
      [REKOMENDASI.REVISI, REKOMENDASI.TOLAK],
      [REKOMENDASI.TOLAK, REKOMENDASI.REVISI],
    ];
    for (const [r1, r2] of pasangan) {
      const h = evaluateCombinedReviews(mk(r1, r2));
      assert.equal(h.boleh, true);
      assert.equal(h.hasilKombinasi, 'ADA_REVISI');
      assert.equal(h.statusTujuan, S.PERLU_REVISI);
      assert.equal(h.perluRapat, false);
    }
  });

  it('TERIMA + TOLAK (dan sebaliknya) -> PERLU_KEPUTUSAN (rapat pleno)', () => {
    for (const [r1, r2] of [
      [REKOMENDASI.TERIMA, REKOMENDASI.TOLAK],
      [REKOMENDASI.TOLAK, REKOMENDASI.TERIMA],
    ]) {
      const h = evaluateCombinedReviews(mk(r1, r2));
      assert.equal(h.boleh, true);
      assert.equal(h.hasilKombinasi, 'TERIMA_TOLAK');
      assert.equal(h.statusTujuan, S.PERLU_KEPUTUSAN);
      assert.equal(h.perluRapat, true);
    }
  });

  it('TOLAK + TOLAK -> DITOLAK tanpa rapat', () => {
    const h = evaluateCombinedReviews(mk(REKOMENDASI.TOLAK, REKOMENDASI.TOLAK));
    assert.equal(h.boleh, true);
    assert.equal(h.statusTujuan, S.DITOLAK);
    assert.equal(h.perluRapat, false);
  });

  it('menolak input tidak lengkap atau urutan duplikat', () => {
    assert.equal(evaluateCombinedReviews([{ urutanReviewer: 1, rekomendasi: 'TERIMA' }]).boleh, false);
    assert.equal(
      evaluateCombinedReviews([
        { urutanReviewer: 1, rekomendasi: 'TERIMA' },
        { urutanReviewer: 1, rekomendasi: 'TERIMA' },
      ]).boleh,
      false
    );
  });
});

describe('Isolasi Keamanan Double-Blind Review', () => {
  it('reviewer 1 tidak pernah menerima skor/catatan milik reviewer 2', () => {
    const reviews = [
      { reviewerId: 'rev-1', urutanReviewer: 1, skor: 88, rekomendasi: 'TERIMA', catatan: 'Bagus' },
      { reviewerId: 'rev-2', urutanReviewer: 2, skor: 42, rekomendasi: 'TOLAK', catatan: 'Rahasia R2' },
    ];
    const hasil = ringkasanBlind(reviews, 'rev-1');
    assert.equal(hasil.nilaiSaya.length, 1);
    assert.equal(hasil.nilaiSaya[0].skor, 88);
    assert.equal(JSON.stringify(hasil).includes('Rahasia R2'), false);
    assert.equal(JSON.stringify(hasil).includes('42'), false);
    assert.equal(hasil.progresPenilaian.length, 2);
  });
});
