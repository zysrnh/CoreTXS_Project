<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Facades\Socialite;

class AuthController extends Controller
{
    private const FELLOW_DOMAIN = '@fellow.lpkia.ac.id';

    private function findRegisteredFellow(string $rawEmail): ?Student
    {
        $email = strtolower(trim($rawEmail));
        if (!str_ends_with($email, self::FELLOW_DOMAIN)) {
            return null;
        }

        $nimPrefix = strtoupper(explode('@', $email)[0] ?? '');
        if ($nimPrefix === '') {
            return null;
        }

        return Student::with('sandboxSession')
            ->where(function ($q) use ($email, $nimPrefix) {
                $q->whereRaw('LOWER(email) = ?', [$email])
                    ->orWhereRaw('UPPER(nim) = ?', [$nimPrefix]);
            })
            ->first();
    }

    private function formatStudentPayload(Student $student): array
    {
        return [
            'student' => [
                'id' => $student->id,
                'nim' => $student->nim,
                'email' => $student->email ?? (strtolower($student->nim) . self::FELLOW_DOMAIN),
                'nama' => $student->nama,
                'kelas' => $student->kelas,
                'prodi' => $student->prodi,
                'role' => $student->role,
            ],
            'sandbox' => $student->sandboxSession?->state_json,
        ];
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:1'],
        ]);

        $email = strtolower(trim($validated['email']));
        if (!str_ends_with($email, self::FELLOW_DOMAIN)) {
            return response()->json([
                'message' => 'Gunakan email kampus berakhiran @fellow.lpkia.ac.id.',
            ], 422);
        }

        $student = $this->findRegisteredFellow($email);
        if (!$student) {
            return response()->json([
                'message' => 'NIM/email tidak terdaftar di kelas praktikum.',
            ], 404);
        }

        if (empty($student->password)) {
            return response()->json([
                'message' => 'Akun belum memiliki password. Pilih tab Buat password terlebih dahulu.',
            ], 422);
        }

        if (!Hash::check($validated['password'], $student->password)) {
            return response()->json([
                'message' => 'Email atau password salah.',
            ], 401);
        }

        return response()->json($this->formatStudentPayload($student));
    }

    public function registerPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ], [
            'password.min' => 'Password minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        $email = strtolower(trim($validated['email']));
        if (!str_ends_with($email, self::FELLOW_DOMAIN)) {
            return response()->json([
                'message' => 'Gunakan email kampus berakhiran @fellow.lpkia.ac.id.',
            ], 422);
        }

        $student = $this->findRegisteredFellow($email);
        if (!$student) {
            return response()->json([
                'message' => 'NIM/email tidak terdaftar di kelas praktikum. Tidak dapat membuat akun.',
            ], 404);
        }

        if (!empty($student->password)) {
            return response()->json([
                'message' => 'Password sudah pernah dibuat untuk akun ini. Silakan langsung masuk.',
            ], 409);
        }

        $student->email = $email;
        $student->password = Hash::make($validated['password']);
        $student->save();

        return response()->json($this->formatStudentPayload($student));
    }

    public function googleRedirect(): RedirectResponse
    {
        if (empty(config('services.google.client_id')) || empty(config('services.google.client_secret'))) {
            return redirect('/?auth_error=' . urlencode(
                'Login Google belum dikonfigurasi. Isi GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env.'
            ));
        }

        return Socialite::driver('google')
            ->with([
                'hd' => 'fellow.lpkia.ac.id',
                'prompt' => 'select_account',
            ])
            ->redirect();
    }

    public function googleCallback(): RedirectResponse
    {
        if (empty(config('services.google.client_id')) || empty(config('services.google.client_secret'))) {
            return redirect('/?auth_error=' . urlencode('Login Google belum dikonfigurasi.'));
        }

        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (\Throwable $e) {
            Log::error('Google OAuth callback failed', [
                'class' => get_class($e),
                'message' => $e->getMessage(),
            ]);
            $detail = app()->environment('local')
                ? ' (' . class_basename($e) . ': ' . $e->getMessage() . ')'
                : '';
            return redirect('/?auth_error=' . urlencode('Autentikasi Google dibatalkan atau gagal.' . $detail));
        }

        $email = strtolower(trim((string) $googleUser->getEmail()));
        if (!str_ends_with($email, self::FELLOW_DOMAIN)) {
            return redirect('/?auth_error=' . urlencode(
                'Hanya email kampus @fellow.lpkia.ac.id yang diizinkan masuk.'
            ));
        }

        $student = $this->findRegisteredFellow($email);
        if (!$student) {
            return redirect('/?auth_error=' . urlencode(
                'Akun Google (' . $email . ') tidak terdaftar di kelas praktikum.'
            ));
        }

        $student->google_id = (string) $googleUser->getId();
        if (empty($student->email)) {
            $student->email = $email;
        }
        $student->save();

        session(['google_login_nim' => $student->nim]);

        return redirect('/?google_login=1');
    }

    public function sessionUser(Request $request): JsonResponse
    {
        $nim = $request->session()->pull('google_login_nim');
        if (!$nim) {
            return response()->json(['student' => null], 200);
        }

        $student = Student::with('sandboxSession')
            ->where('nim', $nim)
            ->first();

        if (!$student) {
            return response()->json(['student' => null], 200);
        }

        return response()->json($this->formatStudentPayload($student));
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
            ->get(['nim', 'email', 'nama', 'kelas', 'prodi', 'role']);

        return response()->json([
            'enabled' => true,
            'students' => $rows,
        ]);
    }
}
