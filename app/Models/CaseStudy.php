<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CaseStudy extends Model
{
    protected $fillable = [
        'slug',
        'judul',
        'badge',
        'deskripsi',
        'fokus_materi',
        'initial_mode',
        'initial_deposit',
        'profile_json',
        'seed_invoices_json',
        'seed_bupots_json',
        'is_active',
    ];

    protected $casts = [
        'profile_json' => 'array',
        'seed_invoices_json' => 'array',
        'seed_bupots_json' => 'array',
        'is_active' => 'boolean',
        'initial_deposit' => 'integer',
    ];
}
