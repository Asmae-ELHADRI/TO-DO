<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Services\TaskService;
use Illuminate\Http\JsonResponse;

class TaskController extends Controller
{
    public function __construct(
        protected TaskService $taskService
    ) {}

    /**
     * GET /api/tasks — List all tasks for the authenticated user.
     */
    public function index(): JsonResponse
    {
        $userId = request()->attributes->get('user_id');
        $tasks  = $this->taskService->getAllForUser($userId);

        return response()->json([
            'success' => true,
            'data'    => $tasks,
        ]);
    }

    /**
     * GET /api/tasks/{id}
     */
    public function show(int $id): JsonResponse
    {
        $userId = request()->attributes->get('user_id');
        $task   = $this->taskService->findForUser($id, $userId);

        if (!$task) {
            return response()->json(['success' => false, 'message' => 'Tâche non trouvée.'], 404);
        }

        return response()->json(['success' => true, 'data' => $task]);
    }

    /**
     * POST /api/tasks
     */
    public function store(StoreTaskRequest $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $task   = $this->taskService->create($request->validated(), $userId);

        return response()->json([
            'success' => true,
            'message' => 'Tâche créée avec succès.',
            'data'    => $task,
        ], 201);
    }

    /**
     * PUT /api/tasks/{id}
     */
    public function update(UpdateTaskRequest $request, int $id): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $task   = $this->taskService->findForUser($id, $userId);

        if (!$task) {
            return response()->json(['success' => false, 'message' => 'Tâche non trouvée.'], 404);
        }

        $task = $this->taskService->update($task, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Tâche mise à jour.',
            'data'    => $task,
        ]);
    }

    /**
     * DELETE /api/tasks/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $userId = request()->attributes->get('user_id');
        $task   = $this->taskService->findForUser($id, $userId);

        if (!$task) {
            return response()->json(['success' => false, 'message' => 'Tâche non trouvée.'], 404);
        }

        $this->taskService->delete($task);

        return response()->json([
            'success' => true,
            'message' => 'Tâche supprimée.',
        ]);
    }
}
