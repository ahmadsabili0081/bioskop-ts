<?php

namespace App\Http\Controllers;

use App\Models\Movie;
use App\Models\Showtime;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CatalogController extends Controller
{
    public function home()
    {
        $movies = Movie::where('is_active', true)
            ->whereHas('showtimes', fn($q) => $q->where('is_active', true)->where('starts_at', '>=', now()))
            ->orderBy('title')
            ->get()
            ->map(fn(Movie $m) => [
                'id'    => $m->id,
                'title' => $m->title,
                'slug' => $m->slug,
                'genre' => $m->genre,
                'duration' => $m->duration,
                'age_rating' => $m->age_rating,
                'poster_url' => $m->poster_url,
                'is_active' => $m->is_active,
            ]);

        return Inertia::render('home', ['movies' => $movies]);
    }

  public function show(Request $request, Movie $movie)
{
    abort_unless($movie->is_active, 404);

    $request->validate(['date' => ['nullable', 'date_format:Y-m-d']]);

    $dates = Showtime::where('movie_id', $movie->id)
        ->where('is_active', true)
        ->where('starts_at', '>', now())
        ->where('starts_at', '<', today()->addDays(7))
        ->orderBy('starts_at')
        ->get(['starts_at'])
        ->map(fn (Showtime $d) => $d->starts_at->toDateString())
        ->unique()
        ->values();

    $selected = $dates->contains($request->query('date'))
        ? $request->query('date')
        : $dates->first();

    $groups = collect();

    if ($selected) {
        $groups = Showtime::with(['studio' => fn ($q) => $q->withCount(['seats' => fn ($s) => $s->where('is_active', true)])])
            ->withCount(['bookingSeats'])
            ->where('movie_id', $movie->id)
            ->where('is_active', true)
            ->whereDate('starts_at', $selected)
            ->where('starts_at', '>', now())
            ->orderBy('starts_at')
            ->get()
            ->groupBy(fn (Showtime $s) => $s->studio->name)
            ->map(fn ($items, $studio) => [
                'studio' => $studio,
                'items' => $items->map(fn (Showtime $s) => [
                    'id' => $s->id,
                    'time' => $s->starts_at->format('H:i'),
                    'price' => $s->price,
                    'seats_left' => max($s->studio->seats_count - $s->booking_seats_count, 0),
                ])->values(),
            ])->values();
    }

    return Inertia::render('movies/show', [
        'movie' => [
            'id' => $movie->id,
            'slug' => $movie->slug,
            'title' => $movie->title,
            'synopsis' => $movie->synopsis,
            'genre' => $movie->genre,
            'duration' => $movie->duration,
            'age_rating' => $movie->age_rating,
            'release_label' => $movie->release_date?->translatedFormat('d F Y'),
            'poster_url' => $movie->poster_url,
        ],
        'dates' => $dates->map(fn (string $d) => [
            'value' => $d,
            'label' => Carbon::parse($d)->translatedFormat('D, d M'),
        ])->values(),
        'selected' => $selected,
        'groups' => $groups,
    ]);
} 

        
}
