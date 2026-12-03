<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $table = 'settings';

    public $timestamps = false;

    protected $fillable = [
        'status_pemilihan',
    ];

    /**
     * Get the singleton election setting row, creating it if absent.
     */
    public static function current(): self
    {
        return self::first() ?? self::create([
            'status_pemilihan' => 'ditutup',
        ]);
    }

    public function isOpen(): bool
    {
        return $this->status_pemilihan === 'dibuka';
    }
}
