<?php

namespace App\Events;

use App\Models\Task;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TaskDeleted implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Task $task) {}

    public function broadcastOn(): array
    {
        return [new Channel("tasks.{$this->task->user_id}")];
    }

    public function broadcastAs(): string { return 'task.deleted'; }

    public function broadcastWith(): array
    {
        return [
            'task_id' => $this->task->id,
            'message' => "Tâche supprimée : {$this->task->title}",
        ];
    }
}
