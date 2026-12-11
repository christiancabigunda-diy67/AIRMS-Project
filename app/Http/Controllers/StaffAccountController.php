<?php

namespace App\Http\Controllers;

use App\Models\UserAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StaffAccountController extends Controller
{
    public function riders()
    {
        return response()->json(
            UserAccount::where('role', 'rider')
                ->where('active', true)
                ->orderBy('full_name')
                ->get(['user_id', 'full_name'])
        );
    }

    public function index()
    {
        return response()->json(
            UserAccount::orderByRaw("CASE role WHEN 'owner' THEN 1 WHEN 'employee' THEN 2 ELSE 3 END")
                ->orderBy('full_name')
                ->get(['user_id', 'username', 'role', 'full_name', 'contact_number', 'active'])
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:80'],
            'username' => ['required', 'string', 'max:40'],
            'password' => ['required', 'string', 'min:6'],
            'role' => ['required', 'in:owner,employee,rider'],
            'contact_number' => ['nullable', 'string', 'max:20'],
        ]);

        $username = ltrim(trim($data['username']), '@');
        if ($username === '' || UserAccount::whereRaw('LOWER(username) = ?', [strtolower($username)])->exists()) {
            return response()->json(['message' => 'That username is already taken or invalid.'], 422);
        }

        $user = UserAccount::create([
            'full_name' => trim($data['full_name']),
            'username' => $username,
            'password_hash' => Hash::make($data['password']),
            'role' => $data['role'],
            'contact_number' => $data['contact_number'] ?? null,
            'active' => true,
        ]);

        return response()->json($user, 201);
    }

    public function update(Request $request, int $userId)
    {
        $user = UserAccount::findOrFail($userId);

        $data = $request->validate([
            'full_name' => ['sometimes', 'string', 'max:80'],
            'username' => ['sometimes', 'string', 'max:40'],
            'password' => ['nullable', 'string', 'min:6'],
            'role' => ['sometimes', 'in:owner,employee,rider'],
            'contact_number' => ['nullable', 'string', 'max:20'],
            'active' => ['sometimes', 'boolean'],
        ]);

        if ($request->user()->user_id === $userId && array_key_exists('active', $data) && ! $data['active']) {
            return response()->json(['message' => 'Cannot disable your own active account.'], 422);
        }

        if (isset($data['role']) && $user->role === 'owner' && $data['role'] !== 'owner') {
            if ($request->user()->user_id === $userId) {
                return response()->json(['message' => 'Cannot change your own owner role.'], 422);
            }
            if (UserAccount::where('role', 'owner')->where('active', true)->count() <= 1) {
                return response()->json(['message' => 'Cannot demote the last active owner account.'], 422);
            }
        }

        if (isset($data['username'])) {
            $username = ltrim(trim($data['username']), '@');
            $taken = UserAccount::whereRaw('LOWER(username) = ?', [strtolower($username)])
                ->where('user_id', '!=', $userId)
                ->exists();
            if ($username === '' || $taken) {
                return response()->json(['message' => 'That username is already taken or invalid.'], 422);
            }
            $user->username = $username;
        }
        if (isset($data['full_name'])) {
            $user->full_name = trim($data['full_name']);
        }
        if (isset($data['role'])) {
            $user->role = $data['role'];
        }
        if (array_key_exists('contact_number', $data)) {
            $user->contact_number = $data['contact_number'];
        }
        if (isset($data['password']) && $data['password'] !== '') {
            $user->password_hash = Hash::make($data['password']);
        }
        if (array_key_exists('active', $data)) {
            $user->active = $data['active'];
        }

        $user->save();

        if (! $user->active) {
            $user->tokens()->delete();
        }

        return response()->json($user);
    }

    public function destroy(Request $request, int $userId)
    {
        if ($request->user()->user_id === $userId) {
            return response()->json(['message' => 'Cannot remove your own active account.'], 422);
        }

        $user = UserAccount::findOrFail($userId);

        if ($user->role === 'owner' && UserAccount::where('role', 'owner')->where('active', true)->count() <= 1) {
            return response()->json(['message' => 'Cannot remove the last active owner account.'], 422);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Staff account removed.']);
    }
}
