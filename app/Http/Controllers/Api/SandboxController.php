<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CaseStudy;
use App\Models\SandboxSession;
use App\Models\SptSubmission;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SandboxController extends Controller
{
    public function cases(Request $request): JsonResponse
    {
        $studentKelas = strtoupper(trim((string) $request->query('kelas', '')));

        $cases = CaseStudy::where('is_active', true)
            ->orderBy('id')
            ->get()
            ->filter(function (CaseStudy $c) use ($studentKelas) {
                $targetClass = strtoupper(trim((string) ($c->profile_json['targetClass'] ?? 'ALL')));
                if ($targetClass === '' || $targetClass === 'ALL') {
                    return true;
                }
                if ($studentKelas === '' || $studentKelas === 'DOSEN') {
                    return true;
                }
                return $targetClass === $studentKelas;
            })
            ->values()
            ->map(fn (CaseStudy $c) => [
                'id' => $c->slug,
                'judul' => $c->judul,
                'badge' => $c->badge,
                'deskripsi' => $c->deskripsi,
                'fokusMateri' => $c->fokus_materi,
                'initialMode' => $c->initial_mode,
                'initialDeposit' => $c->initial_deposit,
                'targetClass' => $c->profile_json['targetClass'] ?? 'ALL',
                'durationLimitMinutes' => (int) ($c->profile_json['durationLimitMinutes'] ?? 0),
                'profile' => $c->profile_json,
                'seedInvoices' => $c->seed_invoices_json,
                'seedBupots' => $c->seed_bupots_json,
            ]);

        return response()->json(['cases' => $cases]);
    }

    public function show(string $nim): JsonResponse
    {
        $student = Student::with('sandboxSession')
            ->whereRaw('UPPER(nim) = ?', [strtoupper(trim($nim))])
            ->first();

        if (!$student) {
            return response()->json(['message' => 'Mahasiswa tidak ditemukan.'], 404);
        }

        return response()->json([
            'sandbox' => $student->sandboxSession?->state_json,
        ]);
    }

    public function sync(Request $request, string $nim): JsonResponse
    {
        $student = Student::whereRaw('UPPER(nim) = ?', [strtoupper(trim($nim))])->first();

        if (!$student) {
            return response()->json(['message' => 'Mahasiswa tidak ditemukan.'], 404);
        }

        $validated = $request->validate([
            'state' => ['required', 'array'],
            'missionCompleted' => ['nullable', 'integer', 'min:0', 'max:10'],
        ]);

        $state = $validated['state'];
        $missionCompleted = (int) ($validated['missionCompleted'] ?? 0);

        $session = SandboxSession::updateOrCreate(
            ['student_id' => $student->id],
            [
                'case_id' => (string) ($state['caseId'] ?? 'custom'),
                'case_title' => (string) ($state['caseTitle'] ?? 'Studi kasus'),
                'active_role' => (string) ($state['activeRole'] ?? 'BADAN'),
                'deposit_balance' => (int) ($state['depositBalance'] ?? 0),
                'mission_completed' => $missionCompleted,
                'state_json' => $state,
            ]
        );

        $profile = is_array($state['profile'] ?? null) ? $state['profile'] : [];
        $spts = is_array($state['spts'] ?? null) ? $state['spts'] : [];

        foreach ($spts as $spt) {
            if (!is_array($spt) || empty($spt['id'])) {
                continue;
            }
            $jenis = (string) ($spt['jenis'] ?? 'PPN_MASA');
            $isBadan = $jenis === 'PPN_MASA' || ($state['activeRole'] ?? 'BADAN') === 'BADAN';
            $wpNama = $isBadan
                ? (string) ($profile['namaBadan'] ?? '-')
                : (string) ($profile['namaOp'] ?? '-');
            $wpNpwp = $isBadan
                ? (string) ($profile['npwpBadan16'] ?? '-')
                : (string) ($profile['npwpOp16'] ?? '-');

            SptSubmission::updateOrCreate(
                [
                    'student_id' => $student->id,
                    'spt_client_id' => (string) $spt['id'],
                ],
                [
                    'case_id' => (string) ($state['caseId'] ?? 'custom'),
                    'case_title' => (string) ($state['caseTitle'] ?? 'Studi kasus'),
                    'wp_nama' => $wpNama,
                    'wp_npwp' => $wpNpwp,
                    'jenis' => $jenis,
                    'masa_pajak' => (string) ($spt['masaPajak'] ?? '11-2026'),
                    'tahun_pajak' => (int) ($spt['tahunPajak'] ?? 2026),
                    'status' => (string) ($spt['status'] ?? 'KONSEP'),
                    'pajak_terutang' => (int) ($spt['pajakTerutang'] ?? 0),
                    'kurang_bayar' => (int) ($spt['kurangBayar'] ?? 0),
                    'metode_pelunasan' => $spt['metodePelunasan'] ?? null,
                    'bpe_nomor' => $spt['bpeNomor'] ?? null,
                    'ntpn' => $spt['ntpn'] ?? null,
                    'tanggal_lapor' => $spt['tanggalLapor'] ?? null,
                ]
            );
        }

        return response()->json([
            'ok' => true,
            'updatedAt' => $session->updated_at?->toIso8601String(),
        ]);
    }

    public function clear(string $nim): JsonResponse
    {
        $student = Student::whereRaw('UPPER(nim) = ?', [strtoupper(trim($nim))])->first();

        if (!$student) {
            return response()->json(['message' => 'Mahasiswa tidak ditemukan.'], 404);
        }

        SandboxSession::where('student_id', $student->id)->delete();

        return response()->json(['ok' => true]);
    }
}
