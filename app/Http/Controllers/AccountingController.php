<?php

namespace App\Http\Controllers;

use App\Helpers\EmailNotificationHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Illuminate\Support\Str;

class AccountingController extends Controller
{
    private function isHeadReviewingOwnAccountingSubmission(int $headId, ?int $employeeId): bool
    {
        if ($headId <= 0 || !$employeeId) {
            return false;
        }

        $head = DB::table('heads')->where('id', $headId)->select('email')->first();
        if (!$head || empty($head->email)) {
            return false;
        }

        return DB::table('employees')
            ->where('id', $employeeId)
            ->where('email', $head->email)
            ->exists();
    }

    // Submit a new accounting document (COAF or CNPCA)
    public function submitRequest(Request $request)
    {
        try {
            $documentType = $request->input('documentType');
            Log::info('Document submission started', ['documentType' => $documentType, 'requestData' => $request->all()]);

            $role = $request->session()->get('role');
            $sessionUserId = (int) $request->session()->get('user_id');
            $userId = $sessionUserId;

            if ($role === 'head') {
                $head = DB::table('heads')
                    ->where('id', $sessionUserId)
                    ->select('id', 'first_name', 'last_name', 'email', 'contact', 'password', 'profile_image')
                    ->first();

                if (!$head) {
                    return redirect()->back()->with('error', 'Head record not found.');
                }

                $mappedEmployee = DB::table('employees')->where('email', $head->email)->first();

                if (!$mappedEmployee) {
                    $mappedEmployeeId = DB::table('employees')->insertGetId([
                        'first_name' => $head->first_name,
                        'last_name' => $head->last_name,
                        'dob' => now()->toDateString(),
                        'contact' => trim((string) ($head->contact ?? 'N/A')),
                        'email' => $head->email,
                        'password' => !empty($head->password) ? $head->password : bcrypt(\Illuminate\Support\Str::random(32)),
                        'profile_image' => $head->profile_image,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    $mappedEmployee = DB::table('employees')->where('id', $mappedEmployeeId)->first();
                }

                if (!$mappedEmployee) {
                    return redirect()->back()->with('error', 'Unable to prepare submitter profile.');
                }

                $userId = (int) $mappedEmployee->id;
            }

            if ($documentType === 'coaf') {
                // Validate COAF data
                $validated = $request->validate([
                    'coafDate' => 'required|date',
                    'coafProcurementDescription' => 'required|string',
                    'coafTotalAmount' => ['required', 'numeric', 'min:0', 'regex:/^\d+(\.\d{1,2})?$/'],
                    'coafIssuedDate' => 'required|date',
                ]);

                // Create COAF document record
                $document_id = DB::table('accounting_documents')->insertGetId([
                    'user_id' => $userId,
                    'document_type' => 'coaf',
                    'coaf_date' => $validated['coafDate'],
                    'coaf_procurement_description' => $validated['coafProcurementDescription'],
                    'coaf_total_amount' => $validated['coafTotalAmount'],
                    'coaf_issued_date' => $validated['coafIssuedDate'],
                    'status' => 'pending',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                Log::info('COAF document successfully recorded', ['document_id' => $document_id]);

                $submitterEmployee = DB::table('employees')
                    ->where('id', $userId)
                    ->select('first_name', 'last_name', 'email')
                    ->first();

                $submitterName = $submitterEmployee
                    ? trim(((string) $submitterEmployee->first_name) . ' ' . ((string) $submitterEmployee->last_name))
                    : 'Employee';
                $submitterEmail = $submitterEmployee->email ?? '';

                $accountingHeads = DB::table('heads')
                    ->whereRaw('LOWER(department) LIKE ?', ['%account%'])
                    ->get(['id']);

                foreach ($accountingHeads as $head) {
                    DB::table('notifications')->insert([
                        'recipient_role' => 'head',
                        'recipient_id' => (int) $head->id,
                        'type' => 'coaf_request',
                        'title' => 'New COAF Request',
                        'message' => 'A new COAF request has been submitted and is pending review.',
                        'related_request_id' => $document_id,
                        'is_read' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    EmailNotificationHelper::sendHeadRequestNotification(
                        (int) $head->id,
                        $submitterName,
                        'COAF Request',
                        'Accounting',
                        (int) $document_id,
                        (string) $submitterEmail
                    );
                }

                if (in_array($role, ['employee', 'head'], true) && $sessionUserId > 0) {
                    DB::table('notifications')->insert([
                        'recipient_role' => $role,
                        'recipient_id' => $sessionUserId,
                        'type' => 'coaf_request_submitted',
                        'title' => 'COAF Request Submitted',
                        'message' => 'Your COAF request has been submitted and is pending approval.',
                        'related_request_id' => $document_id,
                        'is_read' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    EmailNotificationHelper::sendToRecipient(
                        $role,
                        $sessionUserId,
                        'COAF Request Submitted',
                        'Your COAF request has been submitted and is pending approval.',
                        url($role === 'head' ? '/head_dashboard' : '/employee_dashboard')
                    );
                }

                if ($request->expectsJson() || $request->wantsJson()) {
                    return response()->json([
                        'success' => true,
                        'message' => 'Certificate of Availability of Funds submitted successfully!',
                    ]);
                }

                $redirectPath = $request->session()->get('role') === 'head' ? '/head_dashboard' : '/employee_dashboard';
                return redirect($redirectPath)->with('success', 'Certificate of Availability of Funds submitted successfully!');
            } elseif (in_array($documentType, ['cnpca', 'conpca'])) {
                // Validate CNPCA data
                $validated = $request->validate([
                    'employeeName' => 'required|string',
                    'employeePosition' => 'required|string',
                    'issuedDate' => 'required|date',
                    'issuedPlace' => 'required|string',
                ]);

                // Create dedicated CNPCA/CONPCA document record
                $conpcaDocumentId = DB::table('conpca_documents')->insertGetId([
                    'user_id' => $userId,
                    'employee_name' => $validated['employeeName'],
                    'employee_position' => $validated['employeePosition'],
                    'issued_date' => $validated['issuedDate'],
                    'signatory_name' => $request->input('signatoryName', ''),
                    'signatory_position' => $request->input('signatoryPosition', ''),
                    'issued_place' => $validated['issuedPlace'],
                    'status' => 'pending',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // Best-effort mirror into accounting_documents if schema supports CNPCA columns
                $accountingDocumentId = null;
                $accountingCnpcaColumns = [
                    'cnpca_employee_name',
                    'cnpca_employee_position',
                    'cnpca_issued_date',
                    'cnpca_signatory_name',
                    'cnpca_signatory_position',
                    'cnpca_issued_place',
                ];

                if (Schema::hasTable('accounting_documents') && Schema::hasColumns('accounting_documents', $accountingCnpcaColumns)) {
                    $accountingDocumentId = DB::table('accounting_documents')->insertGetId([
                        'user_id' => $userId,
                        'document_type' => 'cnpca',
                        'cnpca_employee_name' => $validated['employeeName'],
                        'cnpca_employee_position' => $validated['employeePosition'],
                        'cnpca_issued_date' => $validated['issuedDate'],
                        'cnpca_signatory_name' => $request->input('signatoryName', ''),
                        'cnpca_signatory_position' => $request->input('signatoryPosition', ''),
                        'cnpca_issued_place' => $validated['issuedPlace'],
                        'status' => 'pending',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                } else {
                    Log::warning('Skipped accounting_documents CNPCA mirror due to missing legacy columns');
                }

                Log::info('CNPCA document successfully recorded', [
                    'accounting_document_id' => $accountingDocumentId,
                    'conpca_document_id' => $conpcaDocumentId,
                ]);

                $submitterEmployee = DB::table('employees')
                    ->where('id', $userId)
                    ->select('first_name', 'last_name', 'email')
                    ->first();

                $submitterName = $submitterEmployee
                    ? trim(((string) $submitterEmployee->first_name) . ' ' . ((string) $submitterEmployee->last_name))
                    : 'Employee';
                $submitterEmail = $submitterEmployee->email ?? '';

                $accountingHeads = DB::table('heads')
                    ->whereRaw('LOWER(department) LIKE ?', ['%account%'])
                    ->get(['id']);

                foreach ($accountingHeads as $head) {
                    DB::table('notifications')->insert([
                        'recipient_role' => 'head',
                        'recipient_id' => (int) $head->id,
                        'type' => 'conpca_request',
                        'title' => 'New CONPCA Request',
                        'message' => 'A new CONPCA request has been submitted and is pending review.',
                        'related_request_id' => $conpcaDocumentId,
                        'is_read' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    EmailNotificationHelper::sendHeadRequestNotification(
                        (int) $head->id,
                        $submitterName,
                        'CONPCA Request',
                        'Accounting',
                        (int) $conpcaDocumentId,
                        (string) $submitterEmail
                    );
                }

                if (in_array($role, ['employee', 'head'], true) && $sessionUserId > 0) {
                    DB::table('notifications')->insert([
                        'recipient_role' => $role,
                        'recipient_id' => $sessionUserId,
                        'type' => 'conpca_request_submitted',
                        'title' => 'CONPCA Request Submitted',
                        'message' => 'Your CONPCA request has been submitted and is pending approval.',
                        'related_request_id' => $conpcaDocumentId,
                        'is_read' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    EmailNotificationHelper::sendToRecipient(
                        $role,
                        $sessionUserId,
                        'CONPCA Request Submitted',
                        'Your CONPCA request has been submitted and is pending approval.',
                        url($role === 'head' ? '/head_dashboard' : '/employee_dashboard')
                    );
                }

                if ($request->expectsJson() || $request->wantsJson()) {
                    return response()->json([
                        'success' => true,
                        'message' => 'Certification of No Pending Cash Advance submitted successfully!',
                    ]);
                }

                $redirectPath = $request->session()->get('role') === 'head' ? '/head_dashboard' : '/employee_dashboard';
                return redirect($redirectPath)->with('success', 'Certification of No Pending Cash Advance submitted successfully!');
            } else {
                Log::error('Invalid document type provided', ['documentType' => $documentType]);

                if ($request->expectsJson() || $request->wantsJson()) {
                    return response()->json([
                        'success' => false,
                        'error' => 'Invalid document type provided.',
                    ], 422);
                }

                return redirect()->back()->with('error', 'Invalid document type provided.');
            }
        } catch (\Exception $e) {
            Log::error('Error during document submission', ['error' => $e->getMessage(), 'requestData' => $request->all()]);

            if ($request->expectsJson() || $request->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'error' => 'An error occurred during submission. Please try again.',
                ], 500);
            }

            return redirect()->back()->with('error', 'An error occurred during submission. Please try again.');
        }
    }

    // Approve an accounting document
    public function approveRequest(Request $request)
    {
        try {
            $role = $request->session()->get('role');
            $userId = (int) $request->session()->get('user_id');

            if (!in_array($role, ['admin', 'head'], true)) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Unauthorized'], 403);
                }

                return redirect()->back()->with('error', 'Unauthorized.');
            }

            if ($role === 'head') {
                $headRecord = DB::table('heads')->where('id', $userId)->first();
                $normalizedDepartment = strtolower(trim((string) ($headRecord->department ?? '')));
                if (!str_contains($normalizedDepartment, 'account')) {
                    return response()->json(['success' => false, 'error' => 'Only accounting heads can approve accounting requests.'], 403);
                }
            }

            $validated = $request->validate([
                'document_id' => 'nullable|integer',
                'request_id' => 'nullable|integer',
                'request_source' => 'nullable|in:accounting_documents,conpca_documents',
                'notes' => 'nullable|string',
            ]);

            $documentId = $validated['document_id'] ?? $validated['request_id'] ?? null;
            if (! $documentId) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Document ID is required.'], 422);
                }

                return redirect()->back()->with('error', 'Document ID is required.');
            }

            $sourceTable = $validated['request_source'] ?? 'accounting_documents';

            $approverHead = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->where('heads.id', $userId)
                ->select('heads.first_name', 'heads.last_name', 'designations.name as designation_name')
                ->first();

            $approverName = trim(($approverHead->first_name ?? '').' '.($approverHead->last_name ?? ''));
            $approverDesignation = $approverHead->designation_name ?? null;

            $document = DB::table($sourceTable)
                ->where('id', $documentId)
                ->first();

            if (! $document) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Document not found.'], 404);
                }

                return redirect()->back()->with('error', 'Document not found.');
            }

            if ($role === 'head' && $this->isHeadReviewingOwnAccountingSubmission($userId, (int) ($document->user_id ?? 0))) {
                return response()->json(['success' => false, 'error' => 'You cannot approve your own submitted request.'], 403);
            }

            $currentStatus = strtolower((string) ($document->status ?? ''));
            if (!in_array($currentStatus, ['pending', 'submitted'], true)) {
                return response()->json([
                    'success' => false,
                    'error' => 'Only pending accounting requests can be approved.',
                ], 409);
            }

            $documentLabel = $sourceTable === 'conpca_documents' || strtolower((string) ($document->document_type ?? '')) === 'conpca'
                ? 'CONPCA'
                : 'COAF';

            // Update document status
            $updateData = [
                'status' => 'approved',
                'approved_by_id' => $userId,
                'approval_notes' => $validated['notes'] ?? null,
                'updated_at' => now(),
            ];

            if ($sourceTable === 'conpca_documents') {
                if (!empty($approverName)) {
                    $updateData['signatory_name'] = $approverName;
                }
                if (!empty($approverDesignation)) {
                    $updateData['signatory_position'] = $approverDesignation;
                }
            }

            DB::table($sourceTable)
                ->where('id', $documentId)
                ->update($updateData);

            $approvalMessage = "Your {$documentLabel} document request has been approved.";

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $document->user_id,
                'type' => 'accounting_approved',
                'title' => "{$documentLabel} Document Approved",
                'message' => $approvalMessage,
                'related_request_id' => $documentId,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            EmailNotificationHelper::sendToRecipient(
                'employee',
                (int) $document->user_id,
                "{$documentLabel} Document Approved",
                $approvalMessage,
                url('/employee_dashboard')
            );

            $submitterEmail = DB::table('employees')
                ->where('id', $document->user_id)
                ->value('email');

            if (!empty($submitterEmail)) {
                $linkedHeads = DB::table('heads')
                    ->where('email', $submitterEmail)
                    ->get(['id']);

                foreach ($linkedHeads as $head) {
                    EmailNotificationHelper::sendToRecipient(
                        'head',
                        (int) $head->id,
                        "{$documentLabel} Document Approved",
                        $approvalMessage,
                        url('/head_dashboard')
                    );
                }
            }

            if ($request->expectsJson()) {
                return response()->json(['success' => true, 'message' => 'Document approved successfully!']);
            }

            return redirect()->back()->with('success', 'Document approved successfully!');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'error' => 'Failed to approve document: '.$e->getMessage()], 500);
            }

            return redirect()->back()->with('error', 'Failed to approve document: '.$e->getMessage());
        }
    }

    // Reject an accounting document
    public function rejectRequest(Request $request)
    {
        try {
            $role = $request->session()->get('role');
            $userId = (int) $request->session()->get('user_id');

            if (!in_array($role, ['admin', 'head'], true)) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Unauthorized'], 403);
                }

                return redirect()->back()->with('error', 'Unauthorized.');
            }

            if ($role === 'head') {
                $headRecord = DB::table('heads')->where('id', $userId)->first();
                $normalizedDepartment = strtolower(trim((string) ($headRecord->department ?? '')));
                if (!str_contains($normalizedDepartment, 'account')) {
                    return response()->json(['success' => false, 'error' => 'Only accounting heads can decline accounting requests.'], 403);
                }
            }

            $validated = $request->validate([
                'document_id' => 'nullable|integer',
                'request_id' => 'nullable|integer',
                'request_source' => 'nullable|in:accounting_documents,conpca_documents',
                'reason' => 'required|string',
            ]);

            $documentId = $validated['document_id'] ?? $validated['request_id'] ?? null;
            if (! $documentId) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Document ID is required.'], 422);
                }

                return redirect()->back()->with('error', 'Document ID is required.');
            }

            $sourceTable = $validated['request_source'] ?? 'accounting_documents';

            $document = DB::table($sourceTable)
                ->where('id', $documentId)
                ->first();

            if (! $document) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Document not found.'], 404);
                }

                return redirect()->back()->with('error', 'Document not found.');
            }

            if ($role === 'head' && $this->isHeadReviewingOwnAccountingSubmission($userId, (int) ($document->user_id ?? 0))) {
                return response()->json(['success' => false, 'error' => 'You cannot decline your own submitted request.'], 403);
            }

            $currentStatus = strtolower((string) ($document->status ?? ''));
            if (!in_array($currentStatus, ['pending', 'submitted'], true)) {
                return response()->json([
                    'success' => false,
                    'error' => 'Only pending accounting requests can be declined.',
                ], 409);
            }

            $documentLabel = $sourceTable === 'conpca_documents' || strtolower((string) ($document->document_type ?? '')) === 'conpca'
                ? 'CONPCA'
                : 'COAF';

            // Update document status
            DB::table($sourceTable)
                ->where('id', $documentId)
                ->update([
                    'status' => 'rejected',
                    'rejected_by_id' => $userId,
                    'rejection_reason' => $validated['reason'],
                    'updated_at' => now(),
                ]);

            $rejectionMessage = "Your {$documentLabel} document request has been rejected. Reason: " . trim((string) $validated['reason']);

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $document->user_id,
                'type' => 'accounting_rejected',
                'title' => "{$documentLabel} Document Rejected",
                'message' => $rejectionMessage,
                'related_request_id' => $documentId,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            EmailNotificationHelper::sendToRecipient(
                'employee',
                (int) $document->user_id,
                "{$documentLabel} Document Rejected",
                $rejectionMessage,
                url('/employee_dashboard')
            );

            $submitterEmail = DB::table('employees')
                ->where('id', $document->user_id)
                ->value('email');

            if (!empty($submitterEmail)) {
                $linkedHeads = DB::table('heads')
                    ->where('email', $submitterEmail)
                    ->get(['id']);

                foreach ($linkedHeads as $head) {
                    EmailNotificationHelper::sendToRecipient(
                        'head',
                        (int) $head->id,
                        "{$documentLabel} Document Rejected",
                        $rejectionMessage,
                        url('/head_dashboard')
                    );
                }
            }

            if ($request->expectsJson()) {
                return response()->json(['success' => true, 'message' => 'Document rejected successfully!']);
            }

            return redirect()->back()->with('success', 'Document rejected successfully!');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'error' => 'Failed to reject document: '.$e->getMessage()], 500);
            }

            return redirect()->back()->with('error', 'Failed to reject document: '.$e->getMessage());
        }
    }

    // Get accounting documents for head review
    public function getAccountingDocuments(Request $request)
    {
        try {
            $userId = $request->session()->get('user_id');

            // Get all accounting documents with employee details
            $documents = DB::table('accounting_documents')
                ->leftJoin('employees', 'accounting_documents.user_id', '=', 'employees.id')
                ->select(
                    'accounting_documents.id',
                    'accounting_documents.document_type',
                    'accounting_documents.status',
                    'accounting_documents.created_at',
                    'employees.first_name',
                    'employees.middle_name',
                    'employees.last_name'
                )
                ->orderBy('accounting_documents.created_at', 'desc')
                ->get();

            $unreadCount = DB::table('notifications')
                ->where('recipient_role', 'head')
                ->where('recipient_id', $userId)
                ->where('is_read', false)
                ->where('created_at', '>=', now()->subDays(14))
                ->count();

            return Inertia::render('Head/AccountingDocuments', [
                'documents' => $documents,
                'unreadNotifications' => $unreadCount,
            ]);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to load accounting documents: '.$e->getMessage());
        }
    }

    // Get single accounting document details
    public function getDocumentDetails($id)
    {
        try {
            $document = DB::table('accounting_documents')
                ->where('id', $id)
                ->first();

            if (! $document) {
                return redirect()->back()->with('error', 'Document not found');
            }

            return response()->json([
                'id' => $document->id,
                'document_type' => $document->document_type,
                'coaf_date' => $document->coaf_date,
                'coaf_procurement_description' => $document->coaf_procurement_description,
                'coaf_total_amount' => $document->coaf_total_amount,
                'coaf_issued_date' => $document->coaf_issued_date,
                'coaf_signatory_name' => $document->coaf_signatory_name,
                'coaf_signatory_position' => $document->coaf_signatory_position,
                'cnpca_employee_name' => $document->cnpca_employee_name,
                'cnpca_employee_position' => $document->cnpca_employee_position,
                'cnpca_issued_date' => $document->cnpca_issued_date,
                'cnpca_signatory_name' => $document->cnpca_signatory_name,
                'cnpca_signatory_position' => $document->cnpca_signatory_position,
                'cnpca_issued_place' => $document->cnpca_issued_place,
                'status' => $document->status,
                'approval_notes' => $document->approval_notes,
                'rejection_reason' => $document->rejection_reason,
                'created_at' => $document->created_at,
                'updated_at' => $document->updated_at,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load document details: '.$e->getMessage()], 500);
        }
    }
}
