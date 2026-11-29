<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Student extends Model
{
    protected $fillable = [
        'nim',
        'nama',
        'kelas',
        'prodi',
        'role',
    ];

    public function sandboxSession(): HasOne
    {
        return $this->hasOne(SandboxSession::class);
    }

    public function sptSubmissions(): HasMany
    {
        return $this->hasMany(SptSubmission::class);
    }
}
