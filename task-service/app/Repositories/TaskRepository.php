<?php

namespace App\Repositories;

use App\Models\Task;
use Illuminate\Database\Eloquent\Collection;

class TaskRepository
{
    /**
     * Get all tasks for a specific user.
     */
    public function getAllForUser(int $userId): Collection
    {
        return Task::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Find a task by ID scoped to a specific user.
     */
    public function findForUser(int $id, int $userId): ?Task
    {
        return Task::where('id', $id)
            ->where('user_id', $userId)
            ->first();
    }

    /**
     * Create a new task.
     */
    public function create(array $data, int $userId): Task
    {
        return Task::create(array_merge($data, ['user_id' => $userId]));
    }

    /**
     * Update a task.
     */
    public function update(Task $task, array $data): Task
    {
        $task->update($data);
        return $task->fresh();
    }

    /**
     * Delete a task.
     */
    public function delete(Task $task): void
    {
        $task->delete();
    }
}
