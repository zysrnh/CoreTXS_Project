<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Student extends Model
{
    protected $fillable = [
        'nim',
        'email',
        'nama',
        'kelas',
        'prodi',
        'role',
        'password',
        'google_id',
    ];

    protected $hidden = [
        'password',
        'google_id',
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
