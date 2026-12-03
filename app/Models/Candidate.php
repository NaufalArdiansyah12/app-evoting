<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Candidate extends Model
{
    protected $table = 'candidates';

    public $timestamps = false;

    protected $fillable = [
        'nomor_urut',
        'nama',
        'kelas',
        'foto',
        'jargon',
        'visi',
        'misi',
    ];

    protected function casts(): array
    {
        return [
            'nomor_urut' => 'integer',
        ];
    }

    public function votes(): HasMany
    {
        return $this->hasMany(Vote::class, 'candidate_id');
    }
}
