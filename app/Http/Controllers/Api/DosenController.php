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
    private const STEP_LABELS = [
        'Isi saldo deposit',
        'Terbitkan faktur atau bukti potong',
        'Buat konsep SPT',
        'Posting SPT',
        'Pembayaran',
        'Lapor SPT',
    ];

    /**
     * Hitung progres pengerjaan dari state sandbox (tanpa kolom baru).
     *
     * @return array{percent:int, done:int, total:int, stage:string, steps:array<int,bool>}
     */
    private function computeProgress(?array $state): array
    {
        $total = count(self::STEP_LABELS);

        if (!$state) {
            return [
                'percent' => 0,
                'done' => 0,
                'total' => $total,
                'stage' => 'Belum memulai',
                'steps' => array_fill(0, $total, false),
            ];
        }

        $ledger = is_array($state['ledger'] ?? null) ? $state['ledger'] : [];
        $invoices = is_array($state['invoices'] ?? null) ? $state['invoices'] : [];
        $bupots = is_array($state['bupots'] ?? null) ? $state['bupots'] : [];
        $spts = is_array($state['spts'] ?? null) ? $state['spts'] : [];
        $billings = is_array($state['billings'] ?? null) ? $state['billings'] : [];

        $hasDeposit = ((int) ($state['depositBalance'] ?? 0)) > 0
            || collect($ledger)->contains(fn ($l) => ($l['kategori'] ?? '') === 'DEPOSIT' && ($l['kredit'] ?? 0) > 0);

        $hasDocs = collect($invoices)->contains(fn ($i) => ($i['direction'] ?? '') === 'KELUARAN' && ($i['status'] ?? '') === 'APPROVED')
            || collect($bupots)->contains(fn ($b) => ($b['status'] ?? '') === 'TERBIT');

        $hasConcept = count($spts) > 0;
        $hasPosted = collect($spts)->contains(fn ($s) => !empty($s['posted']) || ($s['status'] ?? 'KONSEP') !== 'KONSEP');
        $reported = collect($spts)->contains(fn ($s) => ($s['status'] ?? '') === 'DILAPORKAN');
        $paid = $reported || collect($billings)->contains(fn ($b) => ($b['status'] ?? '') === 'LUNAS');
        $hasBpe = collect($spts)->contains(fn ($s) => ($s['status'] ?? '') === 'DILAPORKAN' && !empty($s['bpeNomor']));

        $steps = [$hasDeposit, $hasDocs, $hasConcept, $hasPosted, $paid, $hasBpe];
        $done = count(array_filter($steps));

        $stage = 'Selesai';
        foreach ($steps as $idx => $ok) {
            if (!$ok) {
                $stage = self::STEP_LABELS[$idx];
                break;
            }
        }
        if ($stage === 'Pembayaran'
            && collect($spts)->contains(fn ($s) => ($s['status'] ?? '') === 'MENUNGGU_PEMBAYARAN')) {
            $stage = 'Menunggu pembayaran';
        }

        return [
            'percent' => (int) round($done / $total * 100),
            'done' => $done,
            'total' => $total,
            'stage' => $stage,
            'steps' => $steps,
        ];
    }

    public function overview(): JsonResponse
    {
        $students = Student::with(['sandboxSession', 'sptSubmissions'])
            ->where('role', 'student')
            ->orderBy('nim')
            ->get()
            ->map(function (Student $s) {
                $reportedCount = $s->sptSubmissions->where('status', 'DILAPORKAN')->count();
                $session = $s->sandboxSession;
                $progress = $this->computeProgress($session?->state_json);
                $durationMinutes = $session
                    ? (int) $session->created_at->diffInMinutes($session->updated_at)
                    : null;

                return [
                    'id' => $s->id,
                    'nim' => $s->nim,
                    'email' => $s->email,
                    'nama' => $s->nama,
                    'kelas' => $s->kelas,
                    'prodi' => $s->prodi,
                    'caseTitle' => $session?->case_title,
                    'depositBalance' => $session?->deposit_balance ?? 0,
                    'missionCompleted' => $session?->mission_completed ?? 0,
                    'reportedSptCount' => $reportedCount,
                    'progressPercent' => $progress['percent'],
                    'stepsDone' => $progress['done'],
                    'stepsTotal' => $progress['total'],
                    'stage' => $progress['stage'],
                    'durationMinutes' => $durationMinutes,
                    'updatedAt' => $session?->updated_at?->format('Y-m-d H:i'),
                    'lastActiveIso' => $session?->updated_at?->toIso8601String(),
                ];
            });

        $classes = $students
            ->pluck('kelas')
            ->filter()
            ->unique()
            ->sort()
            ->values();

        $submissions = SptSubmission::with('student:id,nim,nama,kelas')
            ->orderByDesc('updated_at')
            ->limit(100)
            ->get()
            ->map(fn (SptSubmission $row) => [
                'id' => $row->id,
                'nim' => $row->student?->nim ?? '-',
                'nama' => $row->student?->nama ?? '-',
                'kelas' => $row->student?->kelas ?? '-',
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
                'averageProgress' => $students->count() > 0
                    ? (int) round($students->avg('progressPercent'))
                    : 0,
            ],
            'classes' => $classes,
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

    public function storeStudent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nim' => ['required', 'string', 'max:32'],
            'nama' => ['required', 'string', 'max:120'],
            'kelas' => ['required', 'string', 'max:32'],
            'email' => ['nullable', 'email', 'max:160'],
            'prodi' => ['nullable', 'string', 'max:120'],
        ]);

        $nim = trim($validated['nim']);
        $email = trim($validated['email'] ?? '') ?: strtolower($nim) . '@fellow.lpkia.ac.id';
        $prodi = trim($validated['prodi'] ?? '') ?: 'D3 Sistem Informasi';

        $student = Student::updateOrCreate(
            ['nim' => $nim],
            [
                'nama' => trim($validated['nama']),
                'kelas' => strtoupper(trim($validated['kelas'])),
                'email' => strtolower($email),
                'prodi' => $prodi,
                'role' => 'student',
            ]
        );

        return response()->json([
            'ok' => true,
            'student' => $student,
        ], 201);
    }

    public function importStudents(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'rows' => ['required', 'array', 'min:1', 'max:500'],
            'rows.*.nim' => ['required', 'string', 'max:32'],
            'rows.*.nama' => ['required', 'string', 'max:120'],
            'rows.*.kelas' => ['required', 'string', 'max:32'],
            'rows.*.email' => ['nullable', 'string', 'max:160'],
            'rows.*.prodi' => ['nullable', 'string', 'max:120'],
        ]);

        $created = 0;
        $updated = 0;

        foreach ($validated['rows'] as $row) {
            $nim = trim((string) $row['nim']);
            $nama = trim((string) $row['nama']);
            $kelas = strtoupper(trim((string) $row['kelas']));
            if ($nim === '' || $nama === '' || $kelas === '') {
                continue;
            }

            $rawEmail = trim((string) ($row['email'] ?? ''));
            $email = $rawEmail !== '' ? strtolower($rawEmail) : strtolower($nim) . '@fellow.lpkia.ac.id';
            $prodi = trim((string) ($row['prodi'] ?? '')) ?: 'D3 Sistem Informasi';

            $existing = Student::where('nim', $nim)->first();
            if ($existing) {
                $existing->update([
                    'nama' => $nama,
                    'kelas' => $kelas,
                    'email' => $email,
                    'prodi' => $prodi,
                    'role' => 'student',
                ]);
                $updated++;
            } else {
                Student::create([
                    'nim' => $nim,
                    'nama' => $nama,
                    'kelas' => $kelas,
                    'email' => $email,
                    'prodi' => $prodi,
                    'role' => 'student',
                ]);
                $created++;
            }
        }

        return response()->json([
            'ok' => true,
            'created' => $created,
            'updated' => $updated,
        ]);
    }

    public function destroyStudent(int $id): JsonResponse
    {
        $student = Student::where('role', 'student')->findOrFail($id);
        $student->delete();

        return response()->json(['ok' => true]);
    }
}
