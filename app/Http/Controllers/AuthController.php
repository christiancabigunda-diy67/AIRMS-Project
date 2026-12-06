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

        $user = UserAccount::whereRaw('LOWER(username) = ?', [strtolower(trim($data['username']))])->first();

        if (! $user || ! $user->active || ! Hash::check($data['password'], $user->password_hash)) {
            return response()->json(['message' => 'Invalid username or password, or account is disabled.'], 401);
        }

        $token = $user->createToken('airms-staff-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
                'full_name' => $user->full_name,
                'role' => $user->role,
            ],
        ]);
    }

    public function me(Request $request)
    {
        $u = $request->user();
        return response()->json([
            'user_id' => $u->user_id,
            'username' => $u->username,
            'full_name' => $u->full_name,
            'role' => $u->role,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()?->currentAccessToken()?->delete();
        return response()->json(['message' => 'Signed out.']);
    }
}
