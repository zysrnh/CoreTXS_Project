import { StudentRecord } from '../types/coretax';

/**
 * Seeder Mahasiswa Kelas 2IF01 — Mata Kuliah Perpajakan (Andryana S.E., M.Ak)
 * Hanya NIM yang terdaftar di daftar ini yang dapat melewati Lapisan 1 (Gerbang Akses Terbatas).
 */
export const STUDENT_SEEDER: StudentRecord[] = [
  {
    nim: '250414010',
    nama: 'Zaki Yusron Hasyimmi',
    kelas: '2IF01',
    prodi: 'Teknik Informatika',
  },
  {
    nim: '250414001',
    nama: 'Aulia Rahmawati',
    kelas: '2IF01',
    prodi: 'Teknik Informatika',
  },
  {
    nim: '250414002',
    nama: 'Bima Pratama Putra',
    kelas: '2IF01',
    prodi: 'Teknik Informatika',
  },
  {
    nim: '250414003',
    nama: 'Citra Dewi Lestari',
    kelas: '2IF01',
    prodi: 'Teknik Informatika',
  },
  {
    nim: '250414004',
    nama: 'Dimas Arya Nugroho',
    kelas: '2IF01',
    prodi: 'Teknik Informatika',
  },
  {
    nim: '250414005',
    nama: 'Nadia Safitri',
    kelas: '2IF01',
    prodi: 'Teknik Informatika',
  },
  {
    nim: 'DOSEN001',
    nama: 'Andryana S.E., M.Ak',
    kelas: 'DOSEN',
    prodi: 'Pengampu Perpajakan',
  },
];

export function findStudentByNim(nimInput: string): StudentRecord | undefined {
  const normalized = nimInput.trim().toUpperCase();
  return STUDENT_SEEDER.find((s) => s.nim.toUpperCase() === normalized);
}
