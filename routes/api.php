<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;

Route::middleware('auth:sanctum')->get('/api/accounting/coaf-requests', function (Request $request) {
    $status = $request->query('status', 'pending');

    $requests = DB::table('accounting_documents')
        ->join('users', 'accounting_documents.user_id', '=', 'users.id')
        ->select(
            'accounting_documents.id',
            'users.name as employee_name',
            'accounting_documents.document_type as type',
            'accounting_documents.created_at as date_submitted',
            'accounting_documents.coaf_total_amount as control_number',
            'accounting_documents.status',
            DB::raw("'Accounting' as department")
        )
        ->where('accounting_documents.document_type', 'coaf')
        ->where('accounting_documents.status', $status)
        ->get();

    return response()->json($requests);
});