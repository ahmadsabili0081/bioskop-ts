<?php

namespace App\Http\Controllers;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Service\MidtransService;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function token(string $token, MidtransService $midtrans){
        $booking = Booking::where('public_token', $token)->firstOrFail();

        if($booking->status !== BookingStatus::Pending){
             return response()->json(['message' => 'Booking ini tidak menunggu pembayaran.'], 422);
        }

        return response()->json(['snap_token' => $midtrans->snapToken($booking)]);
    }

    public function sync(string $token, MidtransService $midtrans){
        $booking = Booking::where('public_token', $token)->firstOrFail();

        if ($booking->status === BookingStatus::Pending && $midtrans->isPaid($booking)) {
            $booking->update(['status' => BookingStatus::Paid]);
        }

        return response()->json(['status' => $booking->status->value]);
    }
}
