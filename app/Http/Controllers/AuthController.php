<?php

namespace App\Http\Controllers;

use App\Models\UserAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $raw = trim($data['username']);
        $handle = ltrim(strtolower($raw), '@');
        $fullName = strtolower($raw);

        $candidates = UserAccount::whereRaw('LOWER(username) = ?', [$handle])
            ->orWhereRaw('LOWER(full_name) = ?', [$fullName])
            ->get();

        $user = $candidates->first(function (UserAccount $candidate) use ($data) {
            return $this->verifyAndUpgradePassword($candidate, $data['password']);
        });

        if (! $user) {
            return response()->json(['message' => 'Invalid username or password.'], 401);
        }

        if (! $user->active) {
            return response()->json(['message' => 'This account is disabled. Contact the owner.'], 403);
        }

        $token = $user->createToken('airms-staff-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
                'full_name' => $user->full_name,
                'role' => strtolower(trim((string) $user->role)),
            ],
        ]);
    }

    private function verifyAndUpgradePassword(UserAccount $user, string $password): bool
    {
        $stored = (string) $user->password_hash;
        if ($stored === '') {
            return false;
        }

        if (str_starts_with($stored, '$2y$') || str_starts_with($stored, '$2a$') || str_starts_with($stored, '$2b$') || str_starts_with($stored, '$argon2')) {
            return Hash::check($password, $stored);
        }

        $matches = hash_equals($stored, $password)
            || hash_equals(strtolower($stored), md5($password))
            || hash_equals(strtolower($stored), hash('sha256', $password));

        if ($matches) {
            $user->password_hash = Hash::make($password);
            $user->save();
        }

        return $matches;
    }

    public function me(Request $request)
    {
        $u = $request->user();
        if (! $u || ! $u->active) {
            $u?->currentAccessToken()?->delete();
            return response()->json(['message' => 'Unauthenticated or account disabled.'], 401);
        }

        return response()->json([
            'user_id' => $u->user_id,
            'username' => $u->username,
            'full_name' => $u->full_name,
            'role' => strtolower(trim((string) $u->role)),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()?->currentAccessToken()?->delete();
        return response()->json(['message' => 'Signed out.']);
    }
}
