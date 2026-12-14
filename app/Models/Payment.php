<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Override;

class Payment extends Model
{
    protected $fillable = [
        'booking_id',
        'snap_token',
        'gateway_ref',
        'method',
        'status',
        'paid_at',
        'payload'
    ];

    #[Override]
    protected function casts()
    {
        return [
            'paid_at' => 'datetime',
            'payload' => 'array'
        ];
    }

    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }
}
