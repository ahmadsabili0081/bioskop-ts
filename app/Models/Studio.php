<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Override;

class Studio extends Model
{
    protected $fillable = [
        'name',
        'rows_count',
        'seats_per_row',
        'is_active'
    ];

    #[Override]
    protected function casts()
    {
        return ['is_active' => 'boolean'];
    }

    public function seats()
    {
        return $this->hasMany(Seat::class);
    }

    public function showtimes()
    {
        return $this->hasMany(Showtime::class);
    }
}
