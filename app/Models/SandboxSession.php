<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SandboxSession extends Model
{
    protected $fillable = [
        'student_id',
        'case_id',
        'case_title',
        'active_role',
        'deposit_balance',
        'mission_completed',
        'state_json',
    ];

    protected $casts = [
        'state_json' => 'array',
        'deposit_balance' => 'integer',
        'mission_completed' => 'integer',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
