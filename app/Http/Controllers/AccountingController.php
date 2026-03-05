<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Illuminate\Support\Str;

class AccountingController extends Controller
{
    // Submit a new accounting document (COAF or CNPCA)
    public function submitRequest(Request $request)
    {
        try {
            $documentType = $request->input('documentType');
            \Log::info('Document submission started', ['documentType' => $documentType, 'requestData' => $request->all()]);

            if ($documentType === 'coaf') {
                // Validate COAF data
                $validated = $request->validate([
                    'coafDate' => 'required|date',
                    'coafProcurementDescription' => 'required|string',
                    'coafTotalAmount' => ['required', 'numeric', 'min:0', 'regex:/^\d+(\.\d{1,2})?$/'],
                    'coafIssuedDate' => 'required|date',
                ]);

                $userId = $request->session()->get('user_id');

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

                \Log::info('COAF document successfully recorded', ['document_id' => $document_id]);

                return redirect('/employee_dashboard')->with('success', 'Certificate of Availability of Funds submitted successfully!');
            } elseif (in_array($documentType, ['cnpca', 'conpca'])) {
                // Validate CNPCA data
                $validated = $request->validate([
                    'employeeName' => 'required|string',
                    'employeePosition' => 'required|string',
                    'issuedDate' => 'required|date',
                    'issuedPlace' => 'required|string',
                ]);

                $userId = $request->session()->get('user_id');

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
                    \Log::warning('Skipped accounting_documents CNPCA mirror due to missing legacy columns');
                }

                \Log::info('CNPCA document successfully recorded', [
                    'accounting_document_id' => $accountingDocumentId,
                    'conpca_document_id' => $conpcaDocumentId,
                ]);

                return redirect('/employee_dashboard')->with('success', 'Certification of No Pending Cash Advance submitted successfully!');
            } else {
                \Log::error('Invalid document type provided', ['documentType' => $documentType]);
                return redirect()->back()->with('error', 'Invalid document type provided.');
            }
        } catch (\Exception $e) {
            \Log::error('Error during document submission', ['error' => $e->getMessage(), 'requestData' => $request->all()]);
            return redirect()->back()->with('error', 'An error occurred during submission. Please try again.');
        }
    }

    // Approve an accounting document
    public function approveRequest(Request $request)
    {
        try {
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

            $userId = $request->session()->get('user_id');
            $sourceTable = $validated['request_source'] ?? 'accounting_documents';

            $approverHead = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->where('heads.id', $userId)
                ->select('heads.first_name', 'heads.last_name', 'heads.designation', 'designations.name as designation_name')
                ->first();

            $approverName = trim(($approverHead->first_name ?? '').' '.($approverHead->last_name ?? ''));
            $approverDesignation = $approverHead->designation_name ?? $approverHead->designation ?? null;

            $document = DB::table($sourceTable)
                ->where('id', $documentId)
                ->first();

            if (! $document) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Document not found.'], 404);
                }

                return redirect()->back()->with('error', 'Document not found.');
            }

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

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $document->user_id,
                'type' => 'accounting_approved',
                'title' => 'Accounting Document Approved',
                'message' => 'Your accounting document has been approved',
                'related_request_id' => $documentId,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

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

            $userId = $request->session()->get('user_id');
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

            // Update document status
            DB::table($sourceTable)
                ->where('id', $documentId)
                ->update([
                    'status' => 'rejected',
                    'rejected_by_id' => $userId,
                    'rejection_reason' => $validated['reason'],
                    'updated_at' => now(),
                ]);

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $document->user_id,
                'type' => 'accounting_rejected',
                'title' => 'Accounting Document Rejected',
                'message' => 'Your accounting document has been rejected',
                'related_request_id' => $documentId,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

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
