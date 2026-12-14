<?php 
namespace App\Service;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\BookingSeat;
use App\Models\Seat;
use App\Models\Showtime;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class BookingService{
    public const MAX_SEATS = 6;
    public const HOLD_MINUTES = 10;

    public function create(Showtime $showtime, array $seatsId, array $customer){
        if(!$showtime->is_active || $showtime->starts_at->isPast() ){
            $this->fail('Jadwal ini sudah tidak tersedia!');
        }

        $seats = Seat::where('studio_id', $showtime->studio_id)
                 ->where('is_active',true)
                 ->whereIn('id', $seatsId)
                 ->orderBy('row_label')
                 ->orderBy('number')->get();

         if($seats->count() !== count(array_unique($seatsId))){
            $this->fail('ada kursi yang tidak valid!');
         }
         
         $this->releaseExpired($showtime->id);

          try {
            return DB::transaction(fn () => $this->save($showtime, $seats, $customer));
        } catch (UniqueConstraintViolationException) {
            $this->fail('Maaf, ada kursi yang baru saja dipesan orang lain. Silakan pilih kursi lain.');
        }
    }
    
    public function releaseExpired(int $showtimeId): void
    {
        $ids = Booking::where('showtime_id', $showtimeId)
            ->where('status', BookingStatus::Pending->value)
            ->where('expires_at', '<', now())
            ->pluck('id');

        foreach ($ids as $id) {
            DB::transaction(function () use ($id) {
                $booking = Booking::lockForUpdate()->find($id);

                if ($booking->status !== BookingStatus::Pending || $booking->expires_at->isFuture()) {
                    return;
                }

                BookingSeat::where('booking_id', $booking->id)->delete();
                $booking->update(['status' => BookingStatus::Expired]);
            });
        }
    }

    private function save (Showtime $showtime, Collection $seats, array $customer){
        $booking = Booking::create([
            'code' => 'BK-'. now()->format('ymd').'-'.strtoupper(Str::random(5)) ,
            'public_token' => Str::random(32),
            'showtime_id' => $showtime->id,
            'customer_name' => $customer['name'],
            'customer_phone' => $customer['phone'],
            'customer_email' => $customer['email'] ?? null,
            'seats_label' => $seats->map(fn($s) => $s->row_label . $s->number)->implode(', '),
            'seat_count' => $seats->count(),
            'total' => $showtime->price * $seats->count(),
            'status' => BookingStatus::Pending,
            'expires_at' => now()->addMinute(self::HOLD_MINUTES)
        ]);

         foreach ($seats as $seat) {
            BookingSeat::create([
                'booking_id'  => $booking->id,
                'showtime_id' => $showtime->id,
                'seat_id'     => $seat->id,
                'price'       => $showtime->price,
            ]);
        }

        return $booking;
    }

    private function fail(string $pesan){
        throw ValidationException::withMessages(['seat_id' => $pesan]);
    }
}

?>