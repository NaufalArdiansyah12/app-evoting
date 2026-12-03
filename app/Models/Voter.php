<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Voter extends Model
{
    protected $table = 'voters';

    public $timestamps = false;

    protected $fillable = [
        'nama',
        'kelas',
        'token',
        'rfid_uid',
        'status_memilih',
    ];

    protected function casts(): array
    {
        return [
            'status_memilih' => 'integer',
        ];
    }

    public function vote(): HasOne
    {
        return $this->hasOne(Vote::class, 'voter_id');
    }
}
