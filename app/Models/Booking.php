<?php

namespace App\Models;

use App\Enums\BookingStatus;
use Illuminate\Database\Eloquent\Model;
use Override;

class Booking extends Model
{
    protected $fillable = [
        'code',
        'public_token',
        'showtime_id',
        'customer_name',
        'customer_phone',
        'customer_email',
        'seats_label',
        'seat_count',
        'total',
        'status',
        'expires_at',
        'checked_in_at',
    ];

    #[Override]
    protected function casts()
    {
        return [
            'status' => BookingStatus::class,
            'expires_at' => "datetime",
            'checked_in_at' => "datetime"
        ];
    }

    public function showtime()
    {
        return $this->belongsTo(Showtime::class);
    }

    public function bookingSeats()
    {
        return $this->hasMany(BookingSeat::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }
}
