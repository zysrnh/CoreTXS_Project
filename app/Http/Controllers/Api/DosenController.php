<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CaseStudy;
use App\Models\SptSubmission;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DosenController extends Controller
{
    public function overview(): JsonResponse
    {
        $students = Student::with(['sandboxSession', 'sptSubmissions'])
            ->where('role', 'student')
            ->orderBy('nim')
            ->get()
            ->map(function (Student $s) {
                $reportedCount = $s->sptSubmissions->where('status', 'DILAPORKAN')->count();
                return [
                    'nim' => $s->nim,
                    'nama' => $s->nama,
                    'kelas' => $s->kelas,
                    'caseTitle' => $s->sandboxSession?->case_title,
                    'depositBalance' => $s->sandboxSession?->deposit_balance ?? 0,
                    'missionCompleted' => $s->sandboxSession?->mission_completed ?? 0,
                    'reportedSptCount' => $reportedCount,
                    'updatedAt' => $s->sandboxSession?->updated_at?->format('Y-m-d H:i'),
                ];
            });

        $submissions = SptSubmission::with('student:id,nim,nama,kelas')
            ->orderByDesc('updated_at')
            ->limit(100)
            ->get()
            ->map(fn (SptSubmission $row) => [
                'id' => $row->id,
                'nim' => $row->student?->nim ?? '-',
                'nama' => $row->student?->nama ?? '-',
                'caseTitle' => $row->case_title,
                'wpNama' => $row->wp_nama,
                'wpNpwp' => $row->wp_npwp,
                'jenis' => $row->jenis,
                'masaPajak' => $row->masa_pajak,
                'status' => $row->status,
                'kurangBayar' => $row->kurang_bayar,
                'bpeNomor' => $row->bpe_nomor,
                'tanggalLapor' => $row->tanggal_lapor,
            ]);

        $cases = CaseStudy::orderByDesc('id')
            ->get()
            ->map(fn (CaseStudy $c) => [
                'id' => $c->id,
                'slug' => $c->slug,
                'judul' => $c->judul,
                'deskripsi' => $c->deskripsi,
                'initialMode' => $c->initial_mode,
                'initialDeposit' => $c->initial_deposit,
                'isActive' => $c->is_active,
                'profile' => $c->profile_json,
            ]);

        return response()->json([
            'summary' => [
                'totalStudents' => $students->count(),
                'activeSessions' => $students->whereNotNull('caseTitle')->count(),
                'reportedSpt' => $submissions->where('status', 'DILAPORKAN')->count(),
                'totalCases' => $cases->where('isActive', true)->count(),
            ],
            'students' => $students,
            'submissions' => $submissions,
            'cases' => $cases,
        ]);
    }

    public function storeCase(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['required', 'string', 'max:1000'],
            'namaOp' => ['required', 'string', 'max:120'],
            'npwpOp16' => ['required', 'string', 'max:16'],
            'ptkpStatus' => ['required', 'in:TK/0,TK/1,TK/2,TK/3,K/0,K/1,K/2,K/3'],
            'namaBadan' => ['required', 'string', 'max:120'],
            'npwpBadan16' => ['required', 'string', 'max:16'],
            'isPkp' => ['required', 'boolean'],
            'initialDeposit' => ['required', 'integer', 'min:0'],
            'initialMode' => ['required', 'in:OP,BADAN'],
        ]);

        $cleanOp = str_pad(preg_replace('/\D/', '', $validated['npwpOp16']) ?? '', 16, '0');
        $cleanBadan = str_pad(preg_replace('/\D/', '', $validated['npwpBadan16']) ?? '', 16, '0');
        $baseSlug = Str::slug($validated['judul']) ?: 'kasus';
        $slug = $baseSlug . '-' . strtolower(Str::random(5));

        $case = CaseStudy::create([
            'slug' => $slug,
            'judul' => trim($validated['judul']),
            'badge' => $validated['initialMode'] === 'BADAN' ? 'WP Badan' : 'WP OP',
            'deskripsi' => trim($validated['deskripsi']),
            'fokus_materi' => 'Studi kasus dosen',
            'initial_mode' => $validated['initialMode'],
            'initial_deposit' => (int) $validated['initialDeposit'],
            'profile_json' => [
                'namaOp' => trim($validated['namaOp']),
                'npwpOp16' => substr($cleanOp, 0, 16),
                'ptkpStatus' => $validated['ptkpStatus'],
                'pekerjaanOp' => 'Wajib Pajak Studi Kasus',
                'namaBadan' => trim($validated['namaBadan']),
                'npwpBadan16' => substr($cleanBadan, 0, 16),
                'nitku22' => substr($cleanBadan, 0, 16) . '000001',
                'klu' => '62019 — Aktivitas Jasa & Perdagangan Umum',
                'isPkp' => (bool) $validated['isPkp'],
                'alamat' => 'Bandung, Jawa Barat',
                'passphrase' => 'PajakAman!2026',
            ],
            'seed_invoices_json' => [],
            'seed_bupots_json' => [],
            'is_active' => true,
        ]);

        return response()->json([
            'ok' => true,
            'case' => [
                'id' => $case->id,
                'slug' => $case->slug,
                'judul' => $case->judul,
            ],
        ], 201);
    }

    public function toggleCase(int $id): JsonResponse
    {
        $case = CaseStudy::findOrFail($id);
        $case->is_active = !$case->is_active;
        $case->save();

        return response()->json([
            'ok' => true,
            'isActive' => $case->is_active,
        ]);
    }

    public function destroyCase(int $id): JsonResponse
    {
        $case = CaseStudy::findOrFail($id);
        $case->delete();

        return response()->json(['ok' => true]);
    }
}
