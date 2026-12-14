<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\MovieController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\ShowtimeController;
use App\Http\Controllers\Admin\StudioController;
use App\Http\Controllers\Admin\TicketController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\PaymentController;
use Illuminate\Support\Facades\Route;

// Route::inertia('/', 'welcome')->name('home');

Route::get('/', [CatalogController::class, 'home'])->name('home');
Route::get('/film/{movie:slug}', [CatalogController::class, 'show'])->name('movies.show');

Route::get('/jadwal/{showtime}', [BookingController::class, 'seats'])->whereNumber('showtime')->name('showtimes.seats');
Route::post('/jadwal/{showtime}/booking', [BookingController::class,'store'])->whereNumber('showtime')->middleware('throttle:10,1')->name('bookings.store');
Route::get('/booking/{token}', [BookingController::class, 'show'])
    ->where('token', '[A-Za-z0-9]+')
    ->name('bookings.show');

Route::get('/booking/{token}', [BookingController::class, 'show'])
    ->where('token', '[A-Za-z0-9]+')
    ->name('bookings.show');

Route::post('/booking/{token}/pay', [PaymentController::class, 'token'])
    ->where('token', '[A-Za-z0-9]+')
    ->name('bookings.pay');

Route::post('/booking/{token}/sync', [PaymentController::class, 'sync'])
    ->where('token', '[A-Za-z0-9]+')
    ->name('bookings.sync');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::resource('movies', MovieController::class)->except('show');

    Route::resource('studios', StudioController::class)->except('show');
    Route::resource('showtimes', ShowtimeController::class)->except('show');

    Route::get('/', [DashboardController::class,'index'])->name('dashboard');
    Route::get('reports', [ReportController::class,'index'])->name('reports.index');
    Route::get('scan', [TicketController::class,'index'])->name('scan.index');
    Route::post('scan', [TicketController::class, 'check'])->middleware('throttle:60,1')->name('scan.check');
});

require __DIR__ . '/settings.php';
