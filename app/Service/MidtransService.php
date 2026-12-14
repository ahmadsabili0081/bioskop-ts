<?php 
namespace App\Service;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Support\Facades\Http;

class MidtransService{
    public function clientKey(){
        return (string) config('services.midtrans.client_key');
    }

    public function snapJsUrl(){
        return $this->production() ? 'https://app.midtrans.com/snap/snap.js' : 'https://app.sandbox.midtrans.com/snap/snap.js';
    }

    public function snapToken(Booking $booking){
        $payment = $booking->payment ?? new Payment(['booking_id' => $booking->id]);

         if ($payment->snap_token) {
            return $payment->snap_token;
        }

        $booking->loadMissing('showtime.movie');

        $response = $this->client()->post($this->snapUrl() . '/snap/v1/transactions', [
             'transaction_details' => [
                'order_id'     => $booking->code,
                'gross_amount' => $booking->total,
            ],
            'item_details' => [[
                'id'       => 'SHOWTIME-' . $booking->showtime_id,
                'price'    => intdiv($booking->total, $booking->seat_count),
                'quantity' => $booking->seat_count,
                'name'     => mb_substr('Tiket ' . $booking->showtime->movie->title, 0, 50),
            ]],
            'customer_details' => ['first_name' => $booking->customer_name],
            'expiry' => ['unit' => 'minutes', 'duration' => 10],
        ]);

        $response->throw();
        $payment->snap_token = $response->json('token');
        $payment->save();

        return $payment->snap_token;
    }

    public function isPaid(Booking $booking): bool
    {
        $result = $this->client()
            ->get($this->coreUrl() . '/v2/' . urlencode($booking->code) . '/status')
            ->json();

        return in_array($result['transaction_status'] ?? null, ['settlement', 'capture'], true);
    }

    private function client(){
        return Http::withBasicAuth((string) config('services.midtrans.server_key'), '')->acceptJson();
    }

    private function production(){
        return (bool) config('services.midtrans.is_production');
    }

    private function snapUrl(){
        return $this->production() ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com';
    }

    private function coreUrl(): string
    {
        return $this->production() ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';
    }
}


?>