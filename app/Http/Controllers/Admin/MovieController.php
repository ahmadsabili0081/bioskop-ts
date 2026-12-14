<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Movie;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Support\Str;

class MovieController extends Controller
{
    public function index()
    {
        $movies = Movie::latest('id')->get()->map(fn(Movie $m) => [
            'id' => $m->id,
            'title' => $m->title,
            'genre' => $m->genre,
            'duration' => $m->duration,
            'age_rating' => $m->age_rating,
            'poster_url' => $m->poster_url,
            'is_active'  => $m->is_active,
        ]);

        return Inertia::render('admin/movies/index', ['movies' => $movies]);
    }

    public function create()
    {
        return Inertia::render('admin/movies/create');
    }

    public function edit(Movie $movie)
    {
        return Inertia::render('admin/movies/edit', [
            'movie' => [
                'id'           => $movie->id,
                'title'        => $movie->title,
                'synopsis'     => $movie->synopsis,
                'genre'        => $movie->genre,
                'duration'     => $movie->duration,
                'age_rating'   => $movie->age_rating,
                'release_date' => $movie->release_date?->toDateString(),
                'is_active'    => $movie->is_active,
                'poster_url'   => $movie->poster_url,
            ],
        ]);
    }


    public function store(Request $request, Movie $movie)
    {
        $data = $request->validate($this->rules(), $this->messages());

        unset($data['poster']);

        if ($data['title'] !== $movie->title) {
            $data['slug'] = $this->uniqueSlug($data['title'], $movie->id);
        }

        if ($request->hasFile('poster')) {
            if ($movie->poster) {
                Storage::disk('public')->delete($movie->poster);
            }
            $data['poster'] = $request->file('poster')->store('posters', 'public');
        }

        Movie::create($data);

        return to_route('admin.movies.index');
    }

    public function update(Request $request, Movie $movie)
    {
        $data = $request->validate($this->rules(), $this->messages());

        unset($data['poster']);

        if ($data['title'] !== $movie->title) {
            $data['slug'] = $this->uniqueSlug($data['title'],  $movie->id);
        }

        if ($request->hasFile('poster')) {
            if ($movie->poster) {
                Storage::disk('public')->delete($movie->poster);
            }

            $data['poster'] = $request->file('poster')->store('posters', 'public');
        }

        $movie->update($data);

        return to_route('admin.movies.index');
    }

    public function destroy(Movie $movie)
    {
        if ($movie->showtimes()->exists()) {
            return back()->withErrors([
                'delete' => "Film ini sudah punya jadwal tayang, Nonaktikan film!"
            ]);
        }

        if ($movie->poster) {
            Storage::disk('public')->delete($movie->poster);
        }

        $movie->delete();

        return to_route('admin.movies.index');
    }

    public function rules()
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'synopsis' => ['nullable', 'string', 'max:1000'],
            'genre' => ['nullable', 'string', 'max:100'],
            'duration' => ['required', 'integer', 'min:1', 'max:600'],
            'age_rating' => ['required', Rule::in(['SU', '13+', '17+', '21+'])],
            'release_date' => ['required', 'date'],
            'is_active'    => ['required', 'boolean'],
            'poster' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048']
        ];
    }

    public function messages()
    {
        return [
            'title.required'      => 'Judul film wajib diisi.',
            'title.max'           => 'Judul maksimal 255 karakter.',
            'duration.integer'    => 'Durasi harus berupa angka (menit).',
            'duration.min'        => 'Durasi minimal 1 menit.',
            'duration.max' => "maksimal menit adalah 600",
            'age_rating.in'       => 'Rating usia tidak valid.',
            'poster.image'        => 'File harus berupa gambar.',
            'poster.mimes'        => 'Poster harus berformat jpg, png, atau webp.',
            'poster.max'          => 'Ukuran poster maksimal 2 MB.',
            'poster.uploaded'     => 'Poster gagal diunggah. Ukurannya mungkin melebihi batas server.',
        ];
    }

    private function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'film';
        $slug = $base;
        $i    = 2;

        while (
            Movie::where('slug', $slug)
            ->when($ignoreId, fn($q) => $q->where('id', '!=', $ignoreId))
            ->exists()
        ) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
