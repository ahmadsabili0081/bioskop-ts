<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to'   => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $from = Carbon::parse($data['from'] ?? today()->subDays(29));
        $to   = Carbon::parse($data['to'] ?? today());

        $base = Booking::query()
            ->whereIn('bookings.status', [BookingStatus::Paid->value, BookingStatus::Used->value])
            ->whereBetween('bookings.created_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()]);

        $perDay = (clone $base)
            ->selectRaw('DATE(bookings.created_at) as day, COUNT(*) as bookings, SUM(bookings.seat_count) as tickets, SUM(bookings.total) as revenue')
            ->groupByRaw('DATE(bookings.created_at)')
            ->orderByDesc('day')
            ->get()
            ->map(fn ($r) => [
                'day'      => Carbon::parse($r->day)->translatedFormat('D, d M Y'),
                'bookings' => (int) $r->bookings,
                'tickets'  => (int) $r->tickets,
                'revenue'  => (int) $r->revenue,
            ]);

        $perMovie = (clone $base)
            ->join('showtimes', 'showtimes.id', '=', 'bookings.showtime_id')
            ->join('movies', 'movies.id', '=', 'showtimes.movie_id')
            ->selectRaw('movies.title as title, SUM(bookings.seat_count) as tickets, SUM(bookings.total) as revenue')
            ->groupBy('movies.id', 'movies.title')
            ->orderByDesc('revenue')
            ->get()
            ->map(fn ($r) => [
                'title'   => $r->title,
                'tickets' => (int) $r->tickets,
                'revenue' => (int) $r->revenue,
            ]);

        return Inertia::render('admin/reports', [
            'filters'   => ['from' => $from->toDateString(), 'to' => $to->toDateString()],
            'totals'    => [
                'revenue'  => $perDay->sum('revenue'),
                'tickets'  => $perDay->sum('tickets'),
                'bookings' => $perDay->sum('bookings'),
            ],
            'per_day'   => $perDay->values(),
            'per_movie' => $perMovie->values(),
        ]);
    }
}
