<?php

namespace Database\Seeders;

use App\Models\Movie;
use App\Models\Seat;
use App\Models\Showtime;
use App\Models\Studio;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = new User();
        $admin->forceFill([
            'name'              => 'Admin Bioskop',
            'email'             => 'admin@bioskop.test',
            'password'          => Hash::make('password'),
            'role'              => 'admin',
            'email_verified_at' => now(),
        ])->save();

        $studios = collect([
            ['Studio 1', 8, 10, 45000],
            ['Studio 2', 6, 8, 50000],
        ])->map(function ($def) {
            [$name, $rows, $perRow, $price] = $def;

            $studio = Studio::create([
                'name'          => $name,
                'rows_count'    => $rows,
                'seats_per_row' => $perRow,
            ]);

            $seats = [];
            for ($r = 0; $r < $rows; $r++) {
                for ($n = 1; $n <= $perRow; $n++) {
                    $seats[] = [
                        'studio_id'  => $studio->id,
                        'row_label'  => chr(65 + $r),
                        'number'     => $n,
                        'is_active'  => true,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
            }
            Seat::insert($seats);

            return ['studio' => $studio, 'price' => $price];
        });

        $movies = collect([
            ['Langit Terakhir', 'Drama', 120, '13+'],
            ['Petualangan Dimas', 'Animasi', 105, 'SU'],
            ['Malam di Kota Tua', 'Horor', 135, '17+'],
        ])->map(fn($m) => Movie::create([
            'title'        => $m[0],
            'slug'         => Str::slug($m[0]),
            'synopsis'     => "Sinopsis singkat film {$m[0]}.",
            'genre'        => $m[1],
            'duration'     => $m[2],
            'age_rating'   => $m[3],
            'release_date' => today()->subDays(7),
        ]));

        $slots = ['12:00', '15:00', '18:00', '21:00'];

        foreach (range(0, 2) as $day) {
            foreach ($studios as $s => $item) {
                foreach ($slots as $i => $time) {
                    $movie = $movies[($i + $s) % $movies->count()];
                    $start = today()->addDays($day)->setTimeFromTimeString($time);

                    Showtime::create([
                        'movie_id'  => $movie->id,
                        'studio_id' => $item['studio']->id,
                        'starts_at' => $start,
                        'ends_at'   => $start->copy()->addMinutes($movie->duration),
                        'price'     => $item['price'],
                    ]);
                }
            }
        }
    }
}
