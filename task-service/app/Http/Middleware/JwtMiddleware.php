<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\TokenExpiredException;
use Tymon\JWTAuth\Exceptions\TokenInvalidException;
use Tymon\JWTAuth\Exceptions\JWTException;

class JwtMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        try {
            $token   = JWTAuth::parseToken();
            $payload = $token->getPayload();

            // Inject user_id as request attribute for controllers
            $request->attributes->set('user_id', $payload->get('sub'));
        } catch (TokenExpiredException $e) {
            return response()->json(['success' => false, 'message' => 'Token expiré.'], 401);
        } catch (TokenInvalidException $e) {
            return response()->json(['success' => false, 'message' => 'Token invalide.'], 401);
        } catch (JWTException $e) {
            return response()->json(['success' => false, 'message' => 'Token absent.'], 401);
        }

        return $next($request);
    }
}
