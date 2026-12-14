<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Override;

class Seat extends Model
{
    protected $fillable = [
        'studio_id',
        'row_label',
        'number',
        'is_active'
    ];

    #[Override]
    protected function casts()
    {
        return ['is_active' => 'boolean'];
    }

    protected function label(): Attribute
    {
        return Attribute::get(fn() => $this->row_label . $this->number);
    }

    public function studio()
    {
        return $this->belongsTo(Studio::class);
    }
}
