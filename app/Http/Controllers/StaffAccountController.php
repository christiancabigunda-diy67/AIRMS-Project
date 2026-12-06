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
            UserAccount::where('role', '!=', 'owner')
                ->orderBy('role')
                ->orderBy('full_name')
                ->get(['user_id', 'username', 'role', 'full_name', 'contact_number', 'active'])
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:80'],
            'username' => ['required', 'string', 'max:40', 'unique:user_accounts,username'],
            'password' => ['required', 'string', 'min:6'],
            'role' => ['required', 'in:employee,rider'],
            'contact_number' => ['nullable', 'string', 'max:20'],
        ]);

        $user = UserAccount::create([
            'full_name' => trim($data['full_name']),
            'username' => trim($data['username']),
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
            'username' => ['sometimes', 'string', 'max:40', 'unique:user_accounts,username,'.$userId.',user_id'],
            'password' => ['nullable', 'string', 'min:6'],
            'active' => ['sometimes', 'boolean'],
        ]);

        if (isset($data['full_name'])) {
            $user->full_name = trim($data['full_name']);
        }
        if (isset($data['username'])) {
            $user->username = trim($data['username']);
        }
        if (! empty($data['password'])) {
            $user->password_hash = Hash::make($data['password']);
        }
        if (array_key_exists('active', $data)) {
            $user->active = $data['active'];
        }

        $user->save();

        return response()->json($user);
    }

    public function destroy(Request $request, int $userId)
    {
        if ($request->user()->user_id === $userId) {
            return response()->json(['message' => 'Cannot remove your own active account.'], 422);
        }

        $user = UserAccount::findOrFail($userId);
        $user->delete();

        return response()->json(['message' => 'Staff account removed.']);
    }
}
