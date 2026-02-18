<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Public channel for orders (no authentication required)
Broadcast::channel('orders', function () {
    return true;
});

// Private channels for employees, heads, and admins
Broadcast::channel('employee.{id}', function ($user, $id) {
    // Check if user is authenticated via session
    if (session('role') === 'employee' && session('user_id') == $id) {
        return true;
    }
    return false;
});

Broadcast::channel('head.{id}', function ($user, $id) {
    if (session('role') === 'head' && session('user_id') == $id) {
        return true;
    }
    return false;
});

Broadcast::channel('admin.{id}', function ($user, $id) {
    if (session('role') === 'admin' && session('user_id') == $id) {
        return true;
    }
    return false;
});
