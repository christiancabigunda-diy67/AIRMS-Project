<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! $user->active) {
            return response()->json(['message' => 'Unauthenticated or account disabled.'], 401);
        }

        $role = strtolower(trim((string) $user->role));

        if (! in_array($role, $roles, true)) {
            return response()->json(['message' => 'Forbidden for your role.'], 403);
        }

        return $next($request);
    }
}
