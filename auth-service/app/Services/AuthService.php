<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Auth;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;

class AuthService
{
    public function __construct(
        protected UserRepository $userRepository
    ) {}

    /**
     * Register a new user and return a JWT token.
     */
    public function register(array $data): array
    {
        $user  = $this->userRepository->create($data);
        $token = JWTAuth::fromUser($user);

        return [
            'user'  => $user,
            'token' => $token,
        ];
    }

    /**
     * Attempt login and return a JWT token on success.
     *
     * @throws \Exception
     */
    public function login(array $credentials): array
    {
        try {
            if (!$token = Auth::guard('api')->attempt($credentials)) {
                throw new \Exception('Invalid credentials', 401);
            }
        } catch (JWTException $e) {
            throw new \Exception('Could not create token', 500);
        }

        return [
            'user'  => Auth::guard('api')->user(),
            'token' => $token,
        ];
    }

    /**
     * Return the currently authenticated user.
     */
    public function me(): ?User
    {
        return Auth::guard('api')->user();
    }

    /**
     * Logout the current user (invalidate the token).
     */
    public function logout(): void
    {
        Auth::guard('api')->logout();
    }

    /**
     * Refresh the current JWT token.
     */
    public function refresh(): string
    {
        return Auth::guard('api')->refresh();
    }
}
