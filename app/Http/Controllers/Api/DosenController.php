<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SptSubmission;
use App\Models\Student;
use Illuminate\Http\JsonResponse;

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

        return response()->json([
            'summary' => [
                'totalStudents' => $students->count(),
                'activeSessions' => $students->whereNotNull('caseTitle')->count(),
                'reportedSpt' => $submissions->where('status', 'DILAPORKAN')->count(),
            ],
            'students' => $students,
            'submissions' => $submissions,
        ]);
    }
}
