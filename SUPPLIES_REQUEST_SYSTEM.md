# Supplies Request System (RIS) - Complete Implementation

## Overview
A complete Requisition and Issue Slip (RIS) request system has been implemented for the FAD application. This system allows employees to request supplies and enables supplies heads to review, approve, and reject requests with full notification and PDF generation capabilities.

## System Features

### 1. Employee Interface (`/employee/supplies/request`)
**Location**: `resources/js/Pages/Employee/SuppliesPage.jsx`

#### Request Creation & Submission
- Employees can fill out a Requisition and Issue Slip form with the following fields:
  - Entity Name
  - Fund Cluster
  - Division
  - Responsibility Center Code
  - Office
  - Items table (Stock No., Unit, Description, Requisition Qty, Stock Available, Issue Qty, Remarks)
  - Purpose
  - Requester details (auto-populated with employee info)
  - Approved by, Issued by, Received by (filled by head upon approval)

#### Request Tracking & Actions
- View all submitted requests in a list format
- View full details of each request in a modal
- Filter by status: Submitted, Approved, Rejected
- **For Approved Requests Only**:
  - Print PDF: Opens PDF in a new window
  - Download PDF: Saves RIS as a PDF file
- View rejection reasons for rejected requests

#### Notification Handling
- Employees receive notifications when their RIS is:
  - **Approved**: "Your RIS (Requisition and Issue Slip) has been approved. RIS No: [RIS-NUMBER]"
  - **Rejected**: "Your RIS (Requisition and Issue Slip) has been rejected"
- Clicking on these notifications takes them directly to their supplies request page

### 2. Head/Supplies Manager Interface (`/head/supplies/requests`)
**Location**: `resources/js/Pages/Head/SuppliesRequests.jsx`

#### Request Review & Management
- Tabbed interface for filtering requests by status:
  - **Pending**: Submitted requests awaiting approval (yellow badge)
  - **Approved**: Approved requests with RIS numbers (green badge)
  - **Rejected**: Rejected requests with reasons (red badge)

#### Request Details Modal
- View all RIS details including:
  - Request information (Entity, Division, Office, etc.)
  - Items list with quantities
  - Purpose of the request
  - Signatures section (Requested by, Approved by, Issued by, Received by)
  - Rejection reasons (for rejected requests)

#### Approval/Rejection Actions
- **For Pending Requests**:
  - **Approve**: 
    - Auto-generates RIS number (RIS-YYYY-XXXXX format)
    - Populates approved_by, issued_by, received_by fields with head info
    - Optional approval notes
    - Sends notification to employee
  - **Reject**: 
    - Requires rejection reason
    - Sends notification to employee
    - Reason visible to employee in their request view

#### PDF Operations
- **For Approved Requests**:
  - Print PDF: Opens PDF in a new browser window (can print from there)
  - Download PDF: Saves the RIS as a PDF file to downloads folder
- PDF includes all form details, items, and signatures

#### Notification Handling
- Supplies heads receive a "New RIS Request" notification when an employee submits a request
- Clicking the notification takes them directly to the supplies requests page
- Pending count automatically updates on dashboard

### 3. Notification System

#### Notification Types
1. **supplies_request** (Head receives when employee submits)
   - Title: "New RIS Request"
   - Message: "New RIS (Requisition and Issue Slip) request submitted"
   - Action: Navigate to `/head/supplies/requests`

2. **supplies_approved** (Employee receives when head approves)
   - Title: "RIS Approved"
   - Message: "Your RIS has been approved. RIS No: [RIS-NUMBER]"
   - Action: Navigate to `/employee/supplies/request`

3. **supplies_rejected** (Employee receives when head rejects)
   - Title: "RIS Rejected"
   - Message: "Your RIS has been rejected"
   - Action: Navigate to `/employee/supplies/request`

#### Notification Features
- Real-time badge showing unread notification count
- Mark as read on click
- Notification dropdown with timestamp (e.g., "2m ago")
- Mark all notifications as read
- Auto-navigation to relevant page based on notification type

### 4. Database Schema

**Table**: `supplies_requests`
```
- id (primary key)
- user_id (employee who submitted)
- ris_no (unique RIS number, generated on approval)
- entity_name
- division
- office
- fund_cluster
- responsibility_center_code
- purpose (text)
- items (JSON array with item details)
- requested_by (JSON with signature details)
- approved_by (JSON with head's approval signature)
- issued_by (JSON with issue details)
- received_by (JSON with received details)
- status (submitted/approved/rejected)
- approved_by_id (head who approved)
- rejected_by_id (head who rejected)
- approval_notes (optional notes from head)
- rejection_reason (required for rejected)
- created_at, updated_at
```

### 5. Backend Controllers & Routes

#### Routes Defined
```php
// Employee submission
POST /supplies/submit → SuppliesController@submitRequest

// Head approval/rejection
POST /supplies/approve → SuppliesController@approveRequest
POST /supplies/reject → SuppliesController@rejectRequest

// Data retrieval
GET /supplies/details/{id} → SuppliesController@getRequestDetails
GET /head/supplies/requests → SuppliesController@getSuppliesRequests

// Employee page
GET /employee/supplies/request → CustomAuthController@employeeSuppliesRequest
```

#### Controller Actions

**SuppliesController**

1. **submitRequest()**
   - Validates form data
   - Creates supplies_requests record with status 'submitted'
   - Generates RIS No: 'PENDING' (changed to RIS-YYYY-XXXXX on approval)
   - Finds all 'Supplies' department heads
   - Creates notifications for each head
   - Returns success message

2. **approveRequest()**
   - Validates request_id and optional notes
   - Generates RIS number (RIS-YYYY-[incrementing number])
   - Gets head's name from database
   - Updates request with:
     - ris_no
     - status = 'approved'
     - approved_by_id (current head)
     - approved_by, issued_by, received_by (all set to head's info)
     - approval_notes
   - Creates notification for original requester
   - Returns success with new RIS No

3. **rejectRequest()**
   - Validates request_id and rejection reason
   - Updates request with:
     - status = 'rejected'
     - rejected_by_id
     - rejection_reason
   - Creates notification for original requester
   - Returns success message

4. **getRequestDetails()**
   - Fetches complete request details by ID
   - Returns all JSON fields decoded for client-side use
   - Used for modal viewing and PDF generation

5. **getSuppliesRequests()**
   - Fetches all supplies requests for head dashboard
   - Joins with employees table for employee names
   - Groups by status (submitted/approved/rejected)
   - Returns with employee information
   - Counts unread notifications

#### CustomAuthController

1. **headDashboard()**
   - **Updated**: Now includes supplies pending count
   - Queries for submitted supplies_requests
   - Adds count to pendingCounts array for 'Supplies' key

2. **employeeSuppliesRequest()**
   - Fetches user (employee or head)
   - Retrieves all supplies_requests for that user
   - Counts unread notifications
   - Renders SuppliesPage with employee data

3. **requestsPage()**
   - **Updated**: Now includes supplies requests
   - For Supplies heads, fetches:
     - Pending supplies_requests (status = 'submitted')
     - Approved supplies_requests
     - Rejected supplies_requests
   - Merges with other request types
   - Returns combined request arrays to RequestsPage

### 6. Frontend Components

#### Header Component (`resources/js/Components/Header.jsx`)
- Already configured to handle supplies notifications
- Recognizes 'supplies_request', 'supplies_approved', 'supplies_rejected' types
- Routes users appropriately on notification click
- Displays notification badges and details

#### HeadDashboard (`resources/js/Pages/HeadDashboard.jsx`)
- Displays 'Supplies' as one of the categories
- Shows pending supplies count (e.g., "Requests: 3")
- Navigates to `/head/supplies/requests` when clicked

### 7. PDF Generation & Printing

#### PDF Content
- Professional layout matching government RIS forms
- Sections for:
  - Document title and RIS number
  - Entity, Division, Office, Fund Cluster details
  - Items table with columns:
    - Stock No., Unit, Description
    - Requisition Qty, Stock Available
    - Issue Qty, Remarks
  - Purpose text
  - Four signature sections:
    - Requested by (Employee)
    - Approved by (Head)
    - Issued by (Head)
    - Received by (Head)
  - Status badge for rejected requests showing rejection reason

#### Technologies
- **html2canvas**: Converts DOM to canvas for PDF-safe rendering
- **jsPDF**: Generates PDF from canvas image
- Responsive design adapts to print media
- Works in all modern browsers

### 8. Workflow Summary

#### Employee Workflow
1. Navigate to `/employee/supplies/request`
2. Fill out RIS form with supplies details
3. Click "Submit RIS"
4. System creates request with 'submitted' status
5. Supplies head receives notification
6. Once approved:
   - Employee receives "RIS Approved" notification
   - Can view approved request in list
   - Can print and download PDF
   - PDF shows complete approved form with all signatures
7. If rejected:
   - Employee receives "RIS Rejected" notification
   - Can view request with rejection reason
   - Cannot print/download (only pending/approved can)

#### Head Workflow
1. Receives "New RIS Request" notification when employee submits
2. Navigate to `/head/supplies/requests`
3. View list of requests filtered by status
4. Click "View" on a pending request
5. Review all details in modal
6. Choose to:
   - **Approve**: Auto-generates RIS No, fills signature fields, sends notification
   - **Reject**: Requires rejection reason, notifies employee
7. After approval, can print/download PDF for records

### 9. Key Files Modified/Created

1. **SuppliesPage.jsx** - Enhanced with view modal and PDF generation
2. **SuppliesRequests.jsx** - Head approval/rejection interface
3. **CustomAuthController.php** - Added supplies request handling
4. **SuppliesController.php** - Already had all required methods
5. **routes/web.php** - Routes already configured
6. **database/migrations/2026_02_03_150000_create_supplies_requests_table.php** - Table structure
7. **Header.jsx** - Already handles supplies notifications

### 10. Testing Checklist

- [ ] Employee can submit supplies request
- [ ] Head receives notification for new request
- [ ] Head can view request details
- [ ] Head can approve request (RIS No auto-generated)
- [ ] Employee receives approval notification
- [ ] Employee can view approved request
- [ ] Employee can print approved request as PDF
- [ ] Employee can download approved request as PDF
- [ ] Head can reject request with reason
- [ ] Employee receives rejection notification
- [ ] Employee can view rejection reason
- [ ] Dashboard shows pending supplies count for supplies head
- [ ] Head can navigate from notification to requests page
- [ ] All PDF content displays correctly
- [ ] Signature sections properly formatted in PDF

### 11. Security & Access Control

- Employee can only view their own supplies requests
- Head can only see supplies requests if department = 'Supplies'
- Only supplies heads can approve/reject supplies requests
- Session-based authentication required
- CSRF token validation on all POST requests
- Input validation on all form submissions

### 12. Future Enhancements

- Email notifications for important events
- Batch approval for multiple RIS
- RIS modification/amendment workflow
- Integration with inventory management
- Export to Excel functionality
- Advanced filtering and search
- Request templates for common supplies
