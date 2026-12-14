<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Movie;
use App\Models\Showtime;
use App\Models\Studio;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;

class ShowtimeController extends Controller
{
    private const BUFFER_MINUTES = 15;

    public function index(Request $request)
    {
        $request->validate(['date' => ['nullable', 'date_format:Y-m-d']]);
        $date = $request->query('date');

        $showtimes = Showtime::with(['movie:id,title', 'studio:id,name'])
            ->withCount('bookingSeats')
            ->when(
                $date,
                fn($q) => $q->whereDate('starts_at', $date),
                fn($q) => $q->where('starts_at', '>=', today()),
            )
            ->orderBy('starts_at')
            ->limit(200)
            ->get()
            ->map(fn(Showtime $s) => [
                'id'          => $s->id,
                'movie_title' => $s->movie->title,
                'studio_name' => $s->studio->name,
                'date_label'  => $s->starts_at->translatedFormat('l, d M Y'),
                'time_label'  => $s->starts_at->format('H:i') . ' – ' . $s->ends_at->format('H:i'),
                'price'       => $s->price,
                'seats_sold'  => $s->booking_seats_count,
                'is_active'   => $s->is_active,
            ]);


        return Inertia::render('admin/showtimes/index', ['showtimes' => $showtimes, 'filters'   => ['date' => $date]]);
    }

    public function create()
    {
        return Inertia::render('admin/showtimes/create', $this->options());
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules(), $this->messages());

        $movie = Movie::findOrFail($data['movie_id']);
        $start = Carbon::parse($data['starts_at']);
        $end = $start->copy()->addMinutes($movie->duration);

        if ($start->isPast() || $end->isPast()) {
            throw ValidationException::withMessages(['starts_at' => 'Tanggal dan waktu mulai harus setidaknya ' . self::BUFFER_MINUTES . ' menit dari sekarang.']);
        }

        $this->ensureNoOverlap($data['studio_id'], $start, $end);

        Showtime::create([
            'movie_id'  => $data['movie_id'],
            'studio_id' => $data['studio_id'],
            'starts_at' => $start,
            'ends_at'   => $end,
            'price'     => $data['price'],
            'is_active' => $data['is_active'] ?? true,
        ]);

        return to_route('admin.showtimes.index');
    }

    public function edit(Showtime $showtime)
    {
        return Inertia::render('admin/showtimes/edit', array_merge($this->options(), [
            'showtime' => [
                'id'        => $showtime->id,
                'movie_id'  => $showtime->movie_id,
                'studio_id' => $showtime->studio_id,
                'starts_at' => $showtime->starts_at->format('Y-m-d H:i'),
                'price'     => $showtime->price,
                'is_active' => $showtime->is_active,
                'locked'    => $showtime->bookingSeats()->exists(),
            ],
        ]));
    }

    public function update(Request $request, Showtime $showtime)
    {
        $data = $request->validate($this->rules(), $this->messages());
        $start = Carbon::parse($data['starts_at']);

        if ($showtime->bookingSeats()->exists()) {
            $changed = (int) $data['movie_id'] !== $showtime->movie_id
                || (int) $data['studio_id'] !== $showtime->studio_id
                || !$start->ne($showtime->starts_at);

            if ($changed) {
                throw ValidationException::withMessages([
                    'starts_at' => 'Jadwal ini sudah punya booking. Film, studio, dan jam tidak bisa diubah.'
                ]);
            }
        }

        $showtime->update([
            'price'     => $data['price'],
            'is_active' => $data['is_active'] ?? true,
        ]);

        return to_route('admin.showtimes.index');
    }

    private function options(): array
    {
        return [
            'movies'  => Movie::active()->orderBy('title')->get(['id', 'title', 'duration']),
            'studios' => Studio::where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ];
    }

    private function ensureNoOverlap(int $studioId, Carbon $start, Carbon $end, ?int $ignoreId = null): void
    {
        $conflict = Showtime::with('movie:id,title')
            ->where('studio_id', $studioId)
            ->when($ignoreId, fn($q) => $q->where('id', '!=', $ignoreId))
            ->where('starts_at', '<', $end->copy()->addMinutes(self::BUFFER_MINUTES))
            ->where('ends_at', '>', $start->copy()->subMinutes(self::BUFFER_MINUTES))
            ->first();

        if ($conflict) {
            throw ValidationException::withMessages([
                'starts_at' => sprintf(
                    'Bentrok dengan "%s" (%s–%s) di studio ini. Jeda antar jadwal minimal %d menit.',
                    $conflict->movie->title,
                    $conflict->starts_at->format('H:i'),
                    $conflict->ends_at->format('H:i'),
                    self::BUFFER_MINUTES,
                ),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'movie_id'  => ['required', 'exists:movies,id'],
            'studio_id' => ['required', 'exists:studios,id'],
            'starts_at' => ['required', 'date_format:Y-m-d\TH:i'],
            'price'     => ['required', 'integer', 'min:0', 'max:1000000'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'movie_id.required'    => 'Pilih film.',
            'studio_id.required'   => 'Pilih studio.',
            'starts_at.required'   => 'Jam tayang wajib diisi.',
            'starts_at.date_format' => 'Format jam tayang tidak valid.',
            'price.required'       => 'Harga tiket wajib diisi.',
            'price.integer'        => 'Harga harus berupa angka bulat.',
            'price.max'            => 'Harga terlalu besar.',
        ];
    }
};
