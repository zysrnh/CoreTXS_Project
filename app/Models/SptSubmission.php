<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SptSubmission extends Model
{
    protected $fillable = [
        'student_id',
        'spt_client_id',
        'case_id',
        'case_title',
        'wp_nama',
        'wp_npwp',
        'jenis',
        'masa_pajak',
        'tahun_pajak',
        'status',
        'pajak_terutang',
        'kurang_bayar',
        'metode_pelunasan',
        'bpe_nomor',
        'ntpn',
        'tanggal_lapor',
    ];

    protected $casts = [
        'pajak_terutang' => 'integer',
        'kurang_bayar' => 'integer',
        'tahun_pajak' => 'integer',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
