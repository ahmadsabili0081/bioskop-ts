<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Override;

class Showtime extends Model
{
    protected $fillable = [
        'movie_id',
        'studio_id',
        'starts_at',
        'ends_at',
        'price',
        'is_active'
    ];

    #[Override]
    protected function casts()
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'price'     => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function movie()
    {
        return $this->belongsTo(Movie::class);
    }

    public function studio()
    {
        return $this->belongsTo(Studio::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function bookingSeats()
    {
        return $this->hasMany(BookingSeat::class);
    }
}
