<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TicketController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/scan');
    }

    public function check(Request $request): JsonResponse
    {
        $data  = $request->validate(['token' => ['required', 'string', 'max:100']]);
        $token = trim($data['token']);

        $booking = Booking::with('showtime.movie', 'showtime.studio')
            ->where('public_token', $token)
            ->first();

        if (! $booking) {
            return $this->reject('Tiket tidak ditemukan.');
        }

        if ($booking->status === BookingStatus::Used) {
            $when = $booking->checked_in_at?->translatedFormat('d F Y, H:i');

            return $this->reject("Tiket sudah dipakai pada {$when}.", $booking);
        }

        if ($booking->status !== BookingStatus::Paid) {
            return $this->reject('Tiket tidak berlaku (' . $booking->status->label() . ').', $booking);
        }

        $showtime = $booking->showtime;

        if (now()->lt($showtime->starts_at->copy()->subHours(2))) {
            return $this->reject('Belum waktunya. Pintu dibuka 2 jam sebelum film dimulai.', $booking);
        }

        if (now()->gt($showtime->ends_at)) {
            return $this->reject('Jadwal film ini sudah selesai.', $booking);
        }

        $updated = Booking::whereKey($booking->id)
            ->where('status', BookingStatus::Paid->value)
            ->update([
                'status'        => BookingStatus::Used->value,
                'checked_in_at' => now(),
            ]);

        if (! $updated) {
            return $this->reject('Tiket sudah dipakai.', $booking);
        }

        return response()->json([
            'ok'      => true,
            'message' => 'Tiket valid. Silakan masuk.',
            'booking' => $this->summary($booking),
        ]);
    }

    private function reject(string $message, ?Booking $booking = null): JsonResponse
    {
        return response()->json([
            'ok'      => false,
            'message' => $message,
            'booking' => $booking ? $this->summary($booking) : null,
        ]);
    }

    private function summary(Booking $booking): array
    {
        return [
            'code'          => $booking->code,
            'movie_title'   => $booking->showtime->movie->title,
            'studio_name'   => $booking->showtime->studio->name,
            'date_label'    => $booking->showtime->starts_at->translatedFormat('l, d F Y'),
            'time_label'    => $booking->showtime->starts_at->format('H:i'),
            'seat_labels'   => $booking->seat_labels,
            'customer_name' => $booking->customer_name,
        ];
    }
}