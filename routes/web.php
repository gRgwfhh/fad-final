<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CustomAuthController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Default route - sends users straight to your React Login page
Route::get('/', function () {
    return Inertia::render('Login');
});

// Authentication Routes
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
Route::post('/register', [AuthController::class, 'register']);

// Head registration (administrative accounts)
Route::get('/register-head', [App\Http\Controllers\HeadController::class, 'create'])->name('register.head');
Route::post('/register-head', [App\Http\Controllers\HeadController::class, 'store']);

// Custom login route that mirrors your plain PHP logic
Route::post('/custom-login', [CustomAuthController::class, 'login'])->name('custom.login');

// Head & Employee dashboards (simple session-role protection)
Route::get('/head_dashboard', [CustomAuthController::class, 'headDashboard'])->name('head.dashboard');

Route::post('/head/profile/update', [CustomAuthController::class, 'updateHeadProfile'])->name('head.profile.update');

Route::get('/head/review-log', [CustomAuthController::class, 'reviewLog'])->name('head.review.log');

Route::get('/head/requests', [CustomAuthController::class, 'requestsPage'])->name('head.requests');

Route::get('/employee_dashboard', [CustomAuthController::class, 'employeeDashboard'])->name('employee.dashboard');

Route::post('/employee/profile/update', [CustomAuthController::class, 'updateEmployeeProfile'])->name('employee.profile.update');

// Simple logout endpoint for the custom auth flow
Route::post('/logout', [CustomAuthController::class, 'logout'])->name('custom.logout');

// Custom forgot password (heads -> employees)
Route::get('/forgot-password-custom', function () {
    return Inertia::render('ForgotPassword');
})->name('forgot.custom');

Route::post('/forgot-password-custom', [CustomAuthController::class, 'resetPassword'])->name('forgot.custom.post');

// Dashboard - Protected by 'auth' middleware
Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

// Profile Routes (Existing Laravel Starter Kit routes)
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// User Registration Route using UserController
Route::post('/register', [UserController::class, 'store'])->name('register.store');

// Optional: You can comment this out if you want to use our custom AuthController exclusively
// require __DIR__.'/auth.php';