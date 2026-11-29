<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nim' => ['required', 'string', 'max:32'],
        ]);

        $nim = strtoupper(trim($validated['nim']));

        $student = Student::with('sandboxSession')
            ->whereRaw('UPPER(nim) = ?', [$nim])
            ->first();

        if (!$student) {
            return response()->json([
                'message' => 'NIM tidak ditemukan. Masukkan NIM yang terdaftar.',
            ], 404);
        }

        return response()->json([
            'student' => [
                'id' => $student->id,
                'nim' => $student->nim,
                'nama' => $student->nama,
                'kelas' => $student->kelas,
                'prodi' => $student->prodi,
                'role' => $student->role,
            ],
            'sandbox' => $student->sandboxSession?->state_json,
        ]);
    }

    public function students(): JsonResponse
    {
        $demoAllowed = app()->environment('local')
            || filter_var(env('APP_DEMO_LOGIN', false), FILTER_VALIDATE_BOOL);

        if (!$demoAllowed) {
            return response()->json([
                'enabled' => false,
                'students' => [],
            ]);
        }

        $rows = Student::orderByRaw("CASE WHEN role = 'dosen' THEN 1 ELSE 0 END")
            ->orderBy('id')
            ->get(['nim', 'nama', 'kelas', 'prodi', 'role']);

        return response()->json([
            'enabled' => true,
            'students' => $rows,
        ]);
    }
}
