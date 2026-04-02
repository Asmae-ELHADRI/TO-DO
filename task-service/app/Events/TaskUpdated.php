<?php

namespace App\Events;

use App\Models\Task;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TaskUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Task $task) {}

    public function broadcastOn(): array
    {
        return [new Channel("tasks.{$this->task->user_id}")];
    }

    public function broadcastAs(): string { return 'task.updated'; }

    public function broadcastWith(): array
    {
        return [
            'task'    => $this->task,
            'message' => "Tâche mise à jour : {$this->task->title}",
        ];
    }
}
