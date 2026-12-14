<?php

namespace App\Http\Controllers;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\BookingSeat;
use App\Models\Seat;
use App\Models\Showtime;
use App\Service\BookingService;
use App\Service\MidtransService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BookingController extends Controller
{
    public function __construct(private BookingService $bookings)
    {
    }

    public function seats(Request $request, Showtime $showtime){
        abort_unless($showtime->is_active && $showtime->starts_at->isFuture(), 404);

        $this->bookings->releaseExpired($showtime->id);

        $showtime->load('movie','studio');

        return Inertia::render('showtimes/seats', [
            'showtime' => [
                'id' => $showtime->id,
                'movie_title' => $showtime->movie->title,
                'movie_slug' => $showtime->movie->slug,
                'studio_name' => $showtime->studio->name,
                'date_label'  => $showtime->starts_at->translatedFormat('l, d F Y'),
                'time_label'  => $showtime->starts_at->format('H:i'),
                'price'       => $showtime->price,
            ],
            'seats' => fn () => $this->seatRows($showtime->studio_id),
            'taken'     => fn () => BookingSeat::where('showtime_id', $showtime->id)->pluck('seat_id'),
            'max_seats' => BookingService::MAX_SEATS,
        ]);
    }

    public function store(Request $request, Showtime $showtime){
        $data = $request->validate([
            'seat_ids' => ['required' ,'array','min:1','max:'.BookingService::MAX_SEATS],
            'seat_ids.*'     => ['integer', 'distinct'],
            'customer_name'  => ['required', 'string', 'max:100'],
            'customer_phone' => ['required', 'regex:/^(\+62|0)8\d{8,12}$/'],
            'customer_email' => ['nullable', 'email', 'max:150'],   
        ],[
            'seat_ids.required'       => 'Pilih minimal satu kursi.',
            'seat_ids.max'            => 'Maksimal ' . BookingService::MAX_SEATS . ' kursi per pesanan.',
            'customer_name.required'  => 'Nama wajib diisi.',
            'customer_phone.required' => 'Nomor HP wajib diisi.',
            'customer_phone.regex'    => 'Nomor HP tidak valid. Contoh: 081234567890.',
            'customer_email.email'    => 'Format email tidak valid.',
        ]);

        $booking = $this->bookings->create($showtime, $data['seat_ids'], [
            'name' => trim($data['customer_name']),
            'phone' => $data['customer_phone'],
            'email' => $data['customer_email'] ?? null,
        ]);

        return to_route('bookings.show', $booking->public_token);
    }

    // Halaman booking (status dan hitung mundur)
    public function show(string $token, MidtransService $midtrans)
    {
        $booking = Booking::where('public_token', $token)->firstOrFail();

        $this->bookings->releaseExpired($booking->showtime_id);

        $booking->refresh()->load('showtime.movie', 'showtime.studio');

        $secondsLeft = $booking->status === BookingStatus::Pending
            ? max(0, $booking->expires_at->timestamp - now()->timestamp)
            : 0;

        return Inertia::render('bookings/show', [
            'booking' => [
                'token'         => $booking->public_token,
                'code'          => $booking->code,
                'status'        => $booking->status->value,
                'status_label'  => $booking->status->label(),
                'customer_name' => $booking->customer_name,
                'seat_labels'   => $booking->seat_labels,
                'seat_count'    => $booking->seat_count,
                'total'         => $booking->total,
                'movie_title'   => $booking->showtime->movie->title,
                'studio_name'   => $booking->showtime->studio->name,
                'date_label'    => $booking->showtime->starts_at->translatedFormat('l, d F Y'),
                'time_label'    => $booking->showtime->starts_at->format('H:i'),
                'seconds_left'  => $secondsLeft,
                'qr'            => $booking->status === BookingStatus::Paid ? $booking->public_token : null,
                'used_label'    => $booking->checked_in_at?->translatedFormat('d F Y, H:i'),
            ],
            'snap' => [
                'js'         => $midtrans->snapJsUrl(),
                'client_key' => $midtrans->clientKey(),
            ],
        ]);
    }

    private function seatRows(int $id){
        return Seat::where('studio_id', $id)
               ->where('is_active', true)
               ->orderBy('row_label')
               ->orderBy('number')
               ->get()
               ->groupBy('row_label')
               ->map(fn ($seats, $row) => [
                'row'   => $row,
                'seats' => $seats->map(fn ($s) => [
                    'id'    => $s->id,
                    'label' => $s->row_label . $s->number,
                ])->values(),
            ])
            ->values()
            ->all();
    }
}
