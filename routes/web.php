<?php

use App\Http\Controllers\AdminController;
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

Route::post('/head/change-password', [CustomAuthController::class, 'changePassword'])->name('head.change.password');

Route::get('/head/review-log', [CustomAuthController::class, 'reviewLog'])->name('head.review.log');

Route::get('/head/requests', [CustomAuthController::class, 'requestsPage'])->name('head.requests');

Route::get('/employee_dashboard', [CustomAuthController::class, 'employeeDashboard'])->name('employee.dashboard');

Route::get('/request', [CustomAuthController::class, 'requestForm'])->name('request.form');

Route::get('/employee/human-resources/request', [CustomAuthController::class, 'employeeHumanResourcesRequest'])->name('employee.hr.request');
Route::get('/employee/procurement/request', [CustomAuthController::class, 'employeeProcurementRequest'])->name('employee.procurement.request');
Route::get('/employee/supplies/request', [CustomAuthController::class, 'employeeSuppliesRequest'])->name('employee.supplies.request');
Route::get('/employee/budget/request', [CustomAuthController::class, 'employeeBudgetRequest'])->name('employee.budget.request');
Route::get('/employee/budget/request/{requestId?}', [CustomAuthController::class, 'employeeBudgetRequest'])->name('employee.budget.request');
Route::get('/employee/accounting/request', [CustomAuthController::class, 'employeeAccountingRequest'])->name('employee.accounting.request');

Route::post('/employee/profile/update', [CustomAuthController::class, 'updateEmployeeProfile'])->name('employee.profile.update');

Route::post('/employee/upload-signature', [CustomAuthController::class, 'uploadEmployeeSignature'])->name('employee.upload.signature');

Route::post('/employee/change-password', [CustomAuthController::class, 'changePassword'])->name('employee.change.password');

// Simple logout endpoint for the custom auth flow
Route::post('/logout', [CustomAuthController::class, 'logout'])->name('custom.logout');

// Notification routes
Route::get('/notifications', [CustomAuthController::class, 'getNotifications'])->name('notifications.get');
Route::post('/notifications/read', [CustomAuthController::class, 'markNotificationRead'])->name('notifications.read');
Route::post('/notifications/read-all', [CustomAuthController::class, 'markAllNotificationsRead'])->name('notifications.read-all');

// Employee view approved document
Route::get('/employee/document/{requestId}', [CustomAuthController::class, 'viewApprovedDocument'])->name('employee.view.document');

// Custom forgot password (heads -> employees)
Route::get('/forgot-password-custom', function () {
    return Inertia::render('ForgotPassword');
})->name('forgot.custom');

Route::post('/forgot-password-custom', [CustomAuthController::class, 'resetPassword'])->name('forgot.custom.post');

// Admin account routes
Route::get('/admin/create', [AdminController::class, 'create'])->name('admin.create');
Route::post('/admin/register', [AdminController::class, 'store'])->name('admin.store');
Route::get('/admin/dashboard', [CustomAuthController::class, 'adminDashboard'])->name('admin.dashboard');
Route::post('/admin/profile/update', [CustomAuthController::class, 'updateAdminProfile'])->name('admin.profile.update');
Route::get('/admin/manage-accounts', [CustomAuthController::class, 'manageAccounts'])->name('admin.manage-accounts');
Route::get('/admin/audit-logs', [CustomAuthController::class, 'auditLogs'])->name('admin.audit-logs');
Route::get('/admin/reset-password', [AdminController::class, 'showResetPassword'])->name('admin.password.reset');
Route::post('/admin/reset-password', [AdminController::class, 'resetPassword'])->name('admin.password.reset.post');
Route::get('/admin/change-password', [AdminController::class, 'showChangePassword'])->name('admin.password.change');
Route::post('/admin/change-password', [AdminController::class, 'changePassword'])->name('admin.password.change.post');

// Request management routes
Route::post('/request/approve', [App\Http\Controllers\RequestController::class, 'approveRequest'])->name('request.approve');
Route::post('/request/reject', [App\Http\Controllers\RequestController::class, 'rejectRequest'])->name('request.reject');
Route::post('/request/complete', [App\Http\Controllers\RequestController::class, 'completeRequest'])->name('request.complete');
Route::post('/request/submit', [App\Http\Controllers\RequestController::class, 'submitRequest'])->name('request.submit');

// Procurement routes
Route::post('/procurement/submit', [App\Http\Controllers\ProcurementController::class, 'submitRequest'])->name('procurement.submit');
Route::post('/procurement/approve', [App\Http\Controllers\ProcurementController::class, 'approveRequest'])->name('procurement.approve');
Route::post('/procurement/reject', [App\Http\Controllers\ProcurementController::class, 'rejectRequest'])->name('procurement.reject');

// Supplies routes
Route::post('/supplies/submit', [App\Http\Controllers\SuppliesController::class, 'submitRequest'])->name('supplies.submit');
Route::post('/supplies/approve', [App\Http\Controllers\SuppliesController::class, 'approveRequest'])->name('supplies.approve');
Route::post('/supplies/reject', [App\Http\Controllers\SuppliesController::class, 'rejectRequest'])->name('supplies.reject');

// Budget routes
Route::post('/budget/submit', [App\Http\Controllers\BudgetController::class, 'submitRequest'])->name('budget.submit');
Route::post('/budget/approve', [App\Http\Controllers\BudgetController::class, 'approveRequest'])->name('budget.approve');
Route::post('/budget/reject', [App\Http\Controllers\BudgetController::class, 'rejectRequest'])->name('budget.reject');
Route::post('/budget/liquidation', [App\Http\Controllers\BudgetController::class, 'updateLiquidation'])->name('budget.liquidation');
Route::get('/budget/details/{id}', [App\Http\Controllers\BudgetController::class, 'getRequestDetails'])->name('budget.details');

// Accounting routes
Route::post('/accounting/submit', [App\Http\Controllers\AccountingController::class, 'submitRequest'])->name('accounting.submit');
Route::post('/accounting/approve', [App\Http\Controllers\AccountingController::class, 'approveRequest'])->name('accounting.approve');
Route::post('/accounting/reject', [App\Http\Controllers\AccountingController::class, 'rejectRequest'])->name('accounting.reject');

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