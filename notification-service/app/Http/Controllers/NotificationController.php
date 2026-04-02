<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/notifications — List notifications for the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $userId        = $request->attributes->get('user_id');
        $notifications = Notification::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->take(50)
            ->get();

        return response()->json([
            'success' => true,
            'data'    => $notifications,
        ]);
    }

    /**
     * POST /api/notifications — Create notification (called internally by Task Service).
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'user_id' => 'required|integer',
            'message' => 'required|string',
            'type'    => 'nullable|string|in:created,updated,deleted,info',
        ]);

        $notification = Notification::create([
            'user_id' => $request->user_id,
            'message' => $request->message,
            'type'    => $request->type ?? 'info',
        ]);

        // Broadcast the notification
        event(new \App\Events\NotificationSent($notification));

        return response()->json([
            'success' => true,
            'data'    => $notification,
        ], 201);
    }

    /**
     * PATCH /api/notifications/{id}/read — Mark a notification as read.
     */
    public function markAsRead(Request $request, int $id): JsonResponse
    {
        $userId       = $request->attributes->get('user_id');
        $notification = Notification::where('id', $id)
            ->where('user_id', $userId)
            ->first();

        if (!$notification) {
            return response()->json(['success' => false, 'message' => 'Notification non trouvée.'], 404);
        }

        $notification->update(['read_at' => now()]);

        return response()->json(['success' => true, 'data' => $notification]);
    }
}
