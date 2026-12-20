export interface KetuaKpiData {
  totalUsulan: number;
  totalSubtext: string;
  lolos: number;
  lolosSubtext: string;
  proses: number;
  prosesSubtext: string;
  ditolak: number;
  ditolakSubtext: string;
  dosen: number;
  dosenSubtext: string;
}

export interface KetuaBudgetData {
  terserap: string;
  paguTotal: string;
  persentase: string;
}

export interface KetuaProdiStat {
  prodi: string;
  total: number;
  persentase: number;
  detail: string;
  color: string;
}

export interface KetuaActivityStat {
  kategori: string;
  total: number;
  anggaran: string;
  persentase: number;
  color: string;
}

export interface KetuaPriorityProposal {
  id: string;
  skema: string;
  judul: string;
  ketua: string;
  target: string;
  prodi: string;
  status: string;
  statusNote: string;
  pagu: string;
}

export const KETUA_DASHBOARD_DATA: {
  kpi: KetuaKpiData;
  budget: KetuaBudgetData;
  prodiStats: KetuaProdiStat[];
  activityStats: KetuaActivityStat[];
  priorityProposals: KetuaPriorityProposal[];
} = {
  kpi: {
    totalUsulan: 0,
    totalSubtext: "Memuat…",
    lolos: 0,
    lolosSubtext: "Memuat…",
    proses: 0,
    prosesSubtext: "Memuat…",
    ditolak: 0,
    ditolakSubtext: "Memuat…",
    dosen: 0,
    dosenSubtext: "Memuat…",
  },
  budget: {
    terserap: "Rp 0",
    paguTotal: "Rp 0",
    persentase: "0%",
  },
  prodiStats: [],
  activityStats: [],
  priorityProposals: [],
};
