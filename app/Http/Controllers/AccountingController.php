<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AccountingController extends Controller
{
    // Submit a new accounting document (COAF or CNPCA)
    public function submitRequest(Request $request)
    {
        try {
            $documentType = $request->input('documentType');

            if ($documentType === 'coaf') {
                // Validate COAF data
                $validated = $request->validate([
                    'coafDate' => 'required|date',
                    'coafProcurementDescription' => 'required|string',
                    'coafTotalAmount' => 'required|string',
                    'coafIssuedDate' => 'required|string',
                    'coafSignatoryName' => 'required|string',
                    'coafSignatoryPosition' => 'required|string',
                ]);

                $userId = $request->session()->get('user_id');

                // Create accounting document record
                $document_id = DB::table('accounting_documents')->insertGetId([
                    'user_id' => $userId,
                    'document_type' => 'coaf',
                    'coaf_date' => $validated['coafDate'],
                    'coaf_procurement_description' => $validated['coafProcurementDescription'],
                    'coaf_total_amount' => $validated['coafTotalAmount'],
                    'coaf_issued_date' => $validated['coafIssuedDate'],
                    'coaf_signatory_name' => $validated['coafSignatoryName'],
                    'coaf_signatory_position' => $validated['coafSignatoryPosition'],
                    'status' => 'submitted',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // Notify the head of accounting specifically for COAF
                if ($documentType === 'coaf') {
                    $headOfAccounting = DB::table('heads')
                        ->where('department', 'Accounting')
                        ->first();

                    if ($headOfAccounting) {
                        DB::table('notifications')->insert([
                            'recipient_role' => 'head',
                            'recipient_id' => $headOfAccounting->id,
                            'type' => 'accounting_document',
                            'title' => 'New COAF Submitted',
                            'message' => 'A new Certificate of Availability of Funds has been submitted.',
                            'related_request_id' => $document_id,
                            'is_read' => false,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    } else {
                        // Log or handle the case where no head of accounting is found
                        \Log::warning('No head of accounting found for COAF notification.');
                    }
                }

                $successMessage = 'Certificate of Availability of Funds submitted successfully!';
            } else {
                // Validate CNPCA data
                $validated = $request->validate([
                    'cnpcaEmployeeName' => 'required|string',
                    'cnpcaEmployeePosition' => 'required|string',
                    'cnpcaIssuedDate' => 'required|string',
                    'cnpcaSignatoryName' => 'required|string',
                    'cnpcaSignatoryPosition' => 'required|string',
                    'cnpcaIssuedPlace' => 'required|string',
                ]);

                $userId = $request->session()->get('user_id');

                // Create accounting document record
                $document_id = DB::table('accounting_documents')->insertGetId([
                    'user_id' => $userId,
                    'document_type' => 'cnpca',
                    'cnpca_employee_name' => $validated['cnpcaEmployeeName'],
                    'cnpca_employee_position' => $validated['cnpcaEmployeePosition'],
                    'cnpca_issued_date' => $validated['cnpcaIssuedDate'],
                    'cnpca_signatory_name' => $validated['cnpcaSignatoryName'],
                    'cnpca_signatory_position' => $validated['cnpcaSignatoryPosition'],
                    'cnpca_issued_place' => $validated['cnpcaIssuedPlace'],
                    'status' => 'submitted',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $successMessage = 'Certification of No Pending Cash Advance submitted successfully!';
            }

            // Create notification for supervisors
            $heads = DB::table('employees')
                ->where('role', 'head')
                ->where('status', 'active')
                ->get();

            foreach ($heads as $head) {
                DB::table('notifications')->insert([
                    'recipient_role' => 'head',
                    'recipient_id' => $head->id,
                    'sender_id' => $userId,
                    'type' => 'accounting_document',
                    'reference_id' => $document_id,
                    'message' => $documentType === 'coaf' ? 'New Certificate of Availability of Funds submitted' : 'New Certification of No Pending Cash Advance submitted',
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return redirect()->back()->with('success', $successMessage);
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to submit document: '.$e->getMessage())
                ->withInput();
        }
    }

    // Approve an accounting document
    public function approveRequest(Request $request)
    {
        try {
            $validated = $request->validate([
                'document_id' => 'required|integer|exists:accounting_documents,id',
                'notes' => 'nullable|string',
            ]);

            $userId = $request->session()->get('user_id');

            // Update document status
            DB::table('accounting_documents')
                ->where('id', $validated['document_id'])
                ->update([
                    'status' => 'approved',
                    'approved_by_id' => $userId,
                    'approval_notes' => $validated['notes'],
                    'updated_at' => now(),
                ]);

            // Get the original requester
            $document = DB::table('accounting_documents')
                ->where('id', $validated['document_id'])
                ->first();

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $document->user_id,
                'sender_id' => $userId,
                'type' => 'accounting_approved',
                'reference_id' => $validated['document_id'],
                'message' => 'Your accounting document has been approved',
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return redirect()->back()->with('success', 'Document approved successfully!');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to approve document: '.$e->getMessage());
        }
    }

    // Reject an accounting document
    public function rejectRequest(Request $request)
    {
        try {
            $validated = $request->validate([
                'document_id' => 'required|integer|exists:accounting_documents,id',
                'reason' => 'required|string',
            ]);

            $userId = $request->session()->get('user_id');

            // Update document status
            DB::table('accounting_documents')
                ->where('id', $validated['document_id'])
                ->update([
                    'status' => 'rejected',
                    'rejected_by_id' => $userId,
                    'rejection_reason' => $validated['reason'],
                    'updated_at' => now(),
                ]);

            // Get the original requester
            $document = DB::table('accounting_documents')
                ->where('id', $validated['document_id'])
                ->first();

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $document->user_id,
                'sender_id' => $userId,
                'type' => 'accounting_rejected',
                'reference_id' => $validated['document_id'],
                'message' => 'Your accounting document has been rejected',
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return redirect()->back()->with('success', 'Document rejected successfully!');
        } catch (\Exception $e) {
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
