<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Override;

class Movie extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'synopsis',
        'genre',
        'duration',
        'age_rating',
        'poster',
        'release_date',
        'is_active',
    ];

    protected $appends = ['poster_url'];

    #[Override]
    protected function casts()
    {
        return [
            'release_date' => 'date',
            'is_active'    => 'boolean',
            'duration'     => 'integer',
        ];
    }

    protected function posterUrl(): Attribute
    {
        return Attribute::get(fn() => $this->poster ? asset('storage/' . $this->poster) : null);
    }

    public function showtimes()
    {
        return $this->hasMany(Showtime::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
