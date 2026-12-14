<?php

namespace App\Enums;

enum BookingStatus: string
{
    case Pending   = 'pending';
    case Paid      = 'paid';
    case Used      = 'used';
    case Cancelled = 'cancelled';
    case Expired   = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::Pending => "Menunggu Pembayaran",
            self::Paid => "Lunas",
            self::Used => "Sudah Dipakai",
            self::Cancelled => "Dibatalkan",
            self::Expired => "Kadaluwarsa"
        };
    }

    public function badge()
    {
        return match ($this) {
            self::Pending => "warning",
            self::Paid => "success",
            self::Used => "secondary",
            self::Cancelled => "danger",
            self::Expired => "dark"
        };
    }
}
