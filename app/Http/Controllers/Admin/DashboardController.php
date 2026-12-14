<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Showtime;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(){
        $paid = [BookingStatus::Paid->value, BookingStatus::Used->value];
        
        $today = Booking::whereIn('status', $paid)->whereDate('created_at', today());

        $showtimes = Showtime::with(['movie:id, title','studio:id,name,rows_count,seats_per_row'])
                     ->withCount('bookingSeats')
                     ->where('is_active', true)
                     ->whereDate('starts_at', today())
                     ->orderBy('starts_at')
                     ->get()
                     ->map(fn (Showtime $s) => [
                        'id' => $s->id,
                        'time'     => $s->starts_at->format('H:i'),
                        'movie'    => $s->movie->title,
                        'studio'   => $s->studio->name,
                        'sold' => $s->booking_seats_count,
                         'capacity' => $s->studio->rows_count * $s->studio->seats_per_row,
                    ]);

        return Inertia::render('admin/dashboard', [
            'stats' => [
                  'revenue' => (int) (clone $today)->sum('total'),
                  'tickets' => (int) (clone $today)->sum('seat_count'),
                  'pending' => Booking::where('status', BookingStatus::Pending->value)->where('expires_at', '>', now())->count(),
                  'used'    => (int) Booking::where('status', BookingStatus::Used->value)->whereDate('checked_in_at', today())->sum('seat_count'),
            ],
            'showtimes' => $showtimes
        ]);
    }
}
