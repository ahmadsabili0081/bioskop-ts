<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Seat;
use App\Models\Studio;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;


class StudioController extends Controller
{
    public function index()
    {
        $studios = Studio::withCount('seats')->orderBy('name')->get()->map(fn(Studio $s) => [
            'id' => $s->id,
            'name' => $s->name,
            'rows_count' => $s->rows_count,
            'seats_per_row' => $s->seats_per_row,
            'seats_count' => $s->seats_count,
            'is_active' => $s->is_active
        ]);

        return Inertia::render('admin/studios/index', ['studios' => $studios]);
    }

    public function create(Request $request)
    {
        return Inertia::render('admin/studios/create');
    }


    public function store(Request $request)
    {

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:studios,name'],
            'rows_count' => ['required', 'integer', 'min:1 ', 'max:26'],
            'seats_per_row' => ['required', 'integer', 'min:1 ', 'max:30'],
            'is_active'     => ['required', 'boolean'],
        ], $this->messages());

        DB::transaction(function () use ($data) {
            $studio = Studio::create($data);
            $now    = now();
            $seats  = [];

            for ($r = 0; $r < $data['rows_count']; $r++) {
                for ($k = 1; $k <= $data['seats_per_row']; $k++) {
                    $seats[] = [
                        'studio_id' => $studio->id,
                        'row_label' => chr(65 + $r),
                        'number' => $k,
                        'is_active' => true,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }

            Seat::insert($seats);
        });

        return to_route('admin.studios.index');
    }

    public function edit(Studio $studio)
    {
        return Inertia::render('admin/studios/edit', [
            'studio' => [
                'id' => $studio->id,
                'name' => $studio->name,
                'rows_count'    => $studio->rows_count,
                'seats_per_row' => $studio->seats_per_row,
                'is_active'     => $studio->is_active,
            ]
        ]);
    }

    public function update(Request $request, Studio $studio)
    {
        $data = $request->validate([
            'name'      => ['required', 'string', 'max:100', Rule::unique('studios', 'name')->ignore($studio)],
            'is_active' => ['required', 'boolean'],
        ], $this->messages());

        $studio->update($data);

        return to_route('admin.studios.index');
    }

    public function destroy(Studio $studio)
    {
        if ($studio->showtimes()->exists()) {
            return back()->withErrors([
                'delete' => 'Studio ini sudah punya jadwal tayang. Nonaktifkan saja.',
            ]);
        }

        $studio->delete();

        return to_route('admin.studios.index');
    }

    private function messages(): array
    {
        return [
            'name.required'          => 'Nama studio wajib diisi.',
            'name.unique'            => 'Nama studio sudah dipakai.',
            'rows_count.required'    => 'Jumlah baris wajib diisi.',
            'rows_count.max'         => 'Maksimal 26 baris (huruf A sampai Z).',
            'seats_per_row.required' => 'Jumlah kursi per baris wajib diisi.',
            'seats_per_row.max'      => 'Maksimal 30 kursi per baris.',
        ];
    }
}
