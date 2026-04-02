<?php

namespace App\Services;

use App\Models\Task;
use App\Repositories\TaskRepository;
use App\Events\TaskCreated;
use App\Events\TaskUpdated;
use App\Events\TaskDeleted;
use GuzzleHttp\Client;
use Illuminate\Database\Eloquent\Collection;

class TaskService
{
    public function __construct(
        protected TaskRepository $taskRepository
    ) {}

    public function getAllForUser(int $userId): Collection
    {
        return $this->taskRepository->getAllForUser($userId);
    }

    public function findForUser(int $id, int $userId): ?Task
    {
        return $this->taskRepository->findForUser($id, $userId);
    }

    public function create(array $data, int $userId): Task
    {
        $task = $this->taskRepository->create($data, $userId);

        // Broadcast event
        event(new TaskCreated($task));

        // Notify Notification Service
        $this->notifyService($userId, "Nouvelle tâche ajoutée : {$task->title}", 'created');

        return $task;
    }

    public function update(Task $task, array $data): Task
    {
        $task = $this->taskRepository->update($task, $data);

        event(new TaskUpdated($task));
        $this->notifyService($task->user_id, "Tâche mise à jour : {$task->title}", 'updated');

        return $task;
    }

    public function delete(Task $task): void
    {
        $userId = $task->user_id;
        $title  = $task->title;

        $this->taskRepository->delete($task);

        event(new TaskDeleted($task));
        $this->notifyService($userId, "Tâche supprimée : {$title}", 'deleted');
    }

    /**
     * Persist notification via Notification Service HTTP call.
     */
    protected function notifyService(int $userId, string $message, string $type): void
    {
        try {
            $client = new Client(['timeout' => 2]);
            $client->post(env('NOTIFICATION_SERVICE_URL') . '/api/notifications', [
                'json' => [
                    'user_id' => $userId,
                    'message' => $message,
                    'type'    => $type,
                ],
            ]);
        } catch (\Exception $e) {
            // Non-blocking: log and continue
            \Log::warning('Notification service unreachable: ' . $e->getMessage());
        }
    }
}
