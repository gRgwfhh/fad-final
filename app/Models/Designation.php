<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Designation extends Model
{
    protected $fillable = ['name', 'description'];

    public function employees()
    {
        return $this->hasMany(Employee::class, 'designation_id');
    }

    public function heads()
    {
        return $this->hasMany(Head::class, 'designation_id');
    }
}
