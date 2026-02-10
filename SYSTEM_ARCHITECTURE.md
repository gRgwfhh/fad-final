# Supplies Request System - Architecture & Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FAD SYSTEM                                   │
│                    (Department of Migrant Workers)                   │
└─────────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
        ┌───────▼────────┐  ┌──▼──────────┐  ┌─▼──────────────┐
        │   EMPLOYEES    │  │    HEADS    │  │   DATABASE     │
        │                │  │             │  │                │
        │ ┌────────────┐ │  │ ┌─────────┐ │  │ ┌────────────┐ │
        │ │Supplies Pg │ │  │ │Supplies │ │  │ │   users    │ │
        │ │ RIS Form   │ │  │ │Mgmt Pg  │ │  │ │            │ │
        │ └────────────┘ │  │ └─────────┘ │  │ │employees   │ │
        │                │  │             │  │ │ heads      │ │
        │ ┌────────────┐ │  │ ┌─────────┐ │  │ │supplies_   │ │
        │ │Request Lst │ │  │ │Approval │ │  │ │requests    │ │
        │ │  & Details │ │  │ │ Modal   │ │  │ │notificatns │ │
        │ └────────────┘ │  │ └─────────┘ │  │ └────────────┘ │
        │                │  │             │  │                │
        │ ┌────────────┐ │  │ ┌─────────┐ │  │                │
        │ │ PDF View   │ │  │ │Rejection│ │  │                │
        │ │ Print/DL   │ │  │ │  Modal  │ │  │                │
        │ └────────────┘ │  │ └─────────┘ │  │                │
        └────────────────┘  └─────────────┘  └────────────────┘
                │                   │              │
                └───────────────────┼──────────────┘
                                    │
                        ┌───────────▼──────────┐
                        │  NOTIFICATION SYSTEM │
                        │                      │
                        │ • supplies_request   │
                        │ • supplies_approved  │
                        │ • supplies_rejected  │
                        └──────────────────────┘
```

## Page Navigation Flow

```
EMPLOYEE FLOW:
━━━━━━━━━━━━━━

Employee Dashboard
        │
        └──→ Click "Supplies" Category
                    │
                    └──→ /employee/supplies/request
                            │
                    ┌───────┴────────┐
                    │                │
            Create New RIS      View My Requests
                    │                │
                    │            ┌───┴─────┐
                    │            │          │
                    │        View Details  
                    │            │
                    │    ┌──────┴──────┐
                    │    │             │
                    │  Pending    Approved
                    │    │             │
                    │    │      ┌──────┴──────┐
                    │    │      │             │
                    │    │   Print PDF   Download PDF
                    │    │      │             │
                    │    └──→ View in Browser / Save File
                    │
            ┌──────▼──────┐
            │ Notification│
            │ RIS Approved│
            │ /Rejected   │
            └─────────────┘


HEAD/SUPPLIES MANAGER FLOW:
━━━━━━━━━━━━━━━━━━━━━━━━

Head Dashboard
        │
        └──→ Click "Supplies" OR Notification
                    │
                    └──→ /head/supplies/requests
                            │
                    ┌───────┴────────┬────────────┐
                    │                │            │
                PENDING TAB      APPROVED TAB  REJECTED TAB
                    │                │            │
                View Requests    View Details   View Details
                    │                │            │
                    │            ┌───┴────┐     │
                    │            │        │     │
                ┌───┴─────┐   Print PDF  │   Reject Reason
                │         │   Download  │     │
            APPROVE     REJECT          │     └─ Close
                │         │            │
        Generate RIS   Send       ┌─────▼────────┐
        Send Notif    Notif    Print/Download PDF
                │         │      │
                └────┬────┘      │
                     │           │
            Employee Receives   Save to File
            Notification

```

## Data Model

```
SUPPLIES_REQUESTS TABLE:
═══════════════════════

id              (Primary Key)
├─ user_id      (FK to employees.id)
├─ ris_no        (Unique: RIS-YYYY-XXXXX)
│
├─ Entity Information:
│  ├─ entity_name
│  ├─ division
│  ├─ office
│  ├─ fund_cluster
│  └─ responsibility_center_code
│
├─ Request Content:
│  ├─ purpose     (Text)
│  └─ items       (JSON Array)
│     ├─ stockNo
│     ├─ unit
│     ├─ description
│     ├─ requisitionQty
│     ├─ stockAvailable
│     ├─ issueQty
│     └─ remarks
│
├─ Signature Records (JSON):
│  ├─ requested_by
│  │  ├─ printedName
│  │  ├─ designation
│  │  └─ date
│  ├─ approved_by
│  │  ├─ printedName
│  │  ├─ designation
│  │  └─ date
│  ├─ issued_by
│  │  ├─ printedName
│  │  ├─ designation
│  │  └─ date
│  └─ received_by
│     ├─ printedName
│     ├─ designation
│     └─ date
│
├─ Status & Tracking:
│  ├─ status     (submitted/approved/rejected)
│  ├─ approved_by_id
│  ├─ rejected_by_id
│  ├─ approval_notes
│  ├─ rejection_reason
│  ├─ created_at
│  └─ updated_at


NOTIFICATIONS TABLE:
═══════════════════

id                   (Primary Key)
├─ recipient_role    (employee/head/admin)
├─ recipient_id      (FK to users/heads.id)
├─ type              (supplies_request/supplies_approved/supplies_rejected)
├─ title             (Human readable)
├─ message           (Full message text)
├─ related_request_id (FK to supplies_requests.id)
├─ is_read           (Boolean)
├─ created_at
└─ updated_at
```

## API Endpoints

```
EMPLOYEE ENDPOINTS:
═══════════════════

GET  /employee/supplies/request
     └─ Load employee supplies page
        - Get current employee info
        - Get all their supplies requests
        - Get unread notification count

POST /supplies/submit
     ├─ Input: RIS form data
     │  ├─ entity_name, division, office
     │  ├─ purpose, items array
     │  └─ requested_by info
     ├─ Processing:
     │  ├─ Create supplies_requests record
     │  ├─ Set status = 'submitted'
     │  ├─ Find all Supplies heads
     │  └─ Create notifications for heads
     └─ Response: Success message + redirect


HEAD ENDPOINTS:
═══════════════

GET  /head/supplies/requests
     ├─ Load head supplies management page
     ├─ Get all supplies requests
     ├─ Group by status (submitted/approved/rejected)
     └─ Get unread notification count

POST /supplies/approve
     ├─ Input: request_id, optional approval_notes
     ├─ Processing:
     │  ├─ Generate RIS number
     │  ├─ Get head's name from DB
     │  ├─ Update request:
     │  │  ├─ Set ris_no = 'RIS-YYYY-XXXXX'
     │  │  ├─ Set status = 'approved'
     │  │  ├─ Set approved_by_id
     │  │  ├─ Fill approved_by, issued_by, received_by
     │  │  └─ Store approval_notes
     │  └─ Create notification for employee
     └─ Response: Success + new RIS number

POST /supplies/reject
     ├─ Input: request_id, rejection_reason (required)
     ├─ Processing:
     │  ├─ Update request:
     │  │  ├─ Set status = 'rejected'
     │  │  ├─ Set rejected_by_id
     │  │  └─ Store rejection_reason
     │  └─ Create notification for employee
     └─ Response: Success message

GET  /supplies/details/{id}
     ├─ Input: supplies_request.id
     ├─ Processing:
     │  ├─ Fetch request record
     │  └─ Decode JSON fields
     └─ Response: Complete request object (JSON)


NOTIFICATION ENDPOINTS:
═══════════════════════

GET  /notifications
     ├─ Get all notifications for current user
     │  ├─ Filter by recipient_role & recipient_id
     │  └─ Order by created_at DESC
     └─ Response: Array of notifications

POST /notifications/read
     ├─ Input: notification_id
     ├─ Processing:
     │  └─ Set is_read = true for notification
     └─ Response: Success

POST /notifications/read-all
     ├─ Processing:
     │  └─ Set is_read = true for all user's notifications
     └─ Response: Success
```

## Request Lifecycle Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    RIS REQUEST LIFECYCLE                         │
└─────────────────────────────────────────────────────────────────┘

STAGE 1: SUBMISSION
═══════════════════
[Employee]
   │
   ├─ Fill RIS Form
   ├─ Click "Submit RIS"
   │
   └─→ SuppliesController::submitRequest()
        │
        ├─ Validate form data
        ├─ Create supplies_requests record
        │   └─ status = 'submitted'
        │   └─ ris_no = 'PENDING'
        │
        ├─ Find Supplies heads from heads table
        │   └─ WHERE department = 'Supplies'
        │
        └─→ Create notifications for each head
             └─ type = 'supplies_request'
             └─ title = 'New RIS Request'

[Database]
   │
   ├─ supplies_requests table
   │   └─ New row with status='submitted'
   │
   └─ notifications table
       └─ New rows for each head


STAGE 2: REVIEW (Head Reviews Request)
═══════════════════════════════════════
[Head receives notification]
   │
   ├─ Sees "New RIS Request" notification
   ├─ Clicks notification
   │
   └─→ Navigate to /head/supplies/requests
        │
        ├─ See request in PENDING tab
        ├─ Click "View" button
        │
        └─→ SuppliesController::getRequestDetails()
             │
             └─→ Fetch from supplies_requests table
                  └─ Return all details + decoded JSON

[Modal opens showing]
   ├─ RIS Details
   ├─ Items table
   ├─ Purpose
   └─ Approval/Rejection input fields


STAGE 3A: APPROVAL
══════════════════
[Head in modal]
   │
   ├─ (Optional) Enter approval notes
   ├─ Click "APPROVE" button
   │
   └─→ SuppliesController::approveRequest()
        │
        ├─ Count approved requests
        │   └─ Generate next RIS number
        │       └─ RIS-2026-00001, RIS-2026-00002, etc.
        │
        ├─ Get head information
        │
        ├─ Update supplies_requests record:
        │   ├─ ris_no = 'RIS-YYYY-XXXXX'
        │   ├─ status = 'approved'
        │   ├─ approved_by_id = head_id
        │   ├─ approved_by = {name, designation, date}
        │   ├─ issued_by = {name, designation, date}
        │   ├─ received_by = {name, designation, date}
        │   └─ approval_notes = entered notes
        │
        ├─ Create notification for employee
        │   ├─ type = 'supplies_approved'
        │   ├─ title = 'RIS Approved'
        │   └─ message = 'Your RIS has been approved. RIS No: RIS-YYYY-XXXXX'
        │
        └─ Response: Success + RIS number
            └─ Modal closes & list refreshes


[Employee receives notification]
   │
   ├─ Sees "RIS Approved" notification with RIS number
   ├─ Clicks notification
   │
   └─→ Navigate to /employee/supplies/request
        │
        ├─ See approved request in list (GREEN status)
        ├─ Click "View"
        │
        └─→ Modal opens showing:
             ├─ All request details
             ├─ RIS Number (now visible)
             ├─ Status: APPROVED
             │
             └─→ NEW BUTTONS: "Print PDF" & "Download PDF"
                  │
                  ├─→ Click "Print PDF"
                  │   └─ html2canvas converts DOM to image
                  │   └─ jsPDF creates PDF from image
                  │   └─ window.open(pdfUrl) opens in new tab
                  │   └─ Can print from browser (Ctrl+P)
                  │
                  └─→ Click "Download PDF"
                      └─ html2canvas converts DOM to image
                      └─ jsPDF creates PDF from image
                      └─ pdf.save('RIS_RIS-YYYY-XXXXX.pdf')
                      └─ File saved to Downloads folder


STAGE 3B: REJECTION
═══════════════════
[Head in modal]
   │
   ├─ Enter rejection reason (required)
   ├─ Click "REJECT" button
   │
   └─→ SuppliesController::rejectRequest()
        │
        ├─ Validate rejection reason provided
        │
        ├─ Update supplies_requests record:
        │   ├─ status = 'rejected'
        │   ├─ rejected_by_id = head_id
        │   └─ rejection_reason = entered reason
        │
        ├─ Create notification for employee
        │   ├─ type = 'supplies_rejected'
        │   ├─ title = 'RIS Rejected'
        │   └─ message = 'Your RIS has been rejected'
        │
        └─ Response: Success
            └─ Modal closes & list refreshes


[Employee receives notification]
   │
   ├─ Sees "RIS Rejected" notification
   ├─ Clicks notification
   │
   └─→ Navigate to /employee/supplies/request
        │
        ├─ See rejected request in list (RED status)
        ├─ Click "View"
        │
        └─→ Modal opens showing:
             ├─ All request details
             ├─ Status: REJECTED
             │
             └─→ RED BOX showing:
                  ├─ "Rejection Reason:"
                  └─ [Head's reason text]

```

## Component Interaction

```
┌─────────────────────────────────┐
│     BROWSER / FRONTEND           │
│                                  │
│ ┌──────────────────────────────┐│
│ │ Header Component              ││
│ │ ├─ Notifications icon         ││
│ │ ├─ Unread count badge         ││
│ │ ├─ Notification dropdown       ││
│ │ └─ Notification routing logic  ││
│ └──────────────────────────────┘│
│           │                      │
│           │ Provides notifications
│           │ & navigation         │
│           ▼                      │
│ ┌──────────────────────────────┐│
│ │ SuppliesPage (Employee)       ││
│ │ ├─ Form for submission         ││
│ │ ├─ Request list view           ││
│ │ ├─ View request modal          ││
│ │ └─ PDF generation (html2canvas)││
│ └──────────────────────────────┘│
│           │                      │
│ ┌─────────┴─────────┐           │
│ │                   │           │
│ ▼                   ▼           │
│ POST         GET /supplies/     │
│ /supplies/   details/{id}       │
│ submit                          │
│ │                   │           │
│ └─────────┬─────────┘           │
│           │                      │
│ ┌──────────────────────────────┐│
│ │ SuppliesRequests (Head)       ││
│ │ ├─ Request list (tabs)         ││
│ │ ├─ View request modal          ││
│ │ ├─ Approval action             ││
│ │ ├─ Rejection action            ││
│ │ └─ PDF generation (html2canvas)││
│ └──────────────────────────────┘│
│           │                      │
│     ┌─────┼─────┬─────┐         │
│     │     │     │     │         │
│     ▼     ▼     ▼     ▼         │
│   POST  POST  GET  GET          │
│   /supplies/ /notifications     │
│   approve reject                │
│                                  │
└─────────────────────────────────┘
         │       │       │
         │       │       │ API Calls
         │       │       │
         ▼       ▼       ▼
┌──────────────────────────────┐
│   BACKEND / LARAVEL           │
│                               │
│ ┌───────────────────────────┐│
│ │ CustomAuthController      ││
│ │ ├─ headDashboard()        ││
│ │ ├─ employeeSuppliesReq()  ││
│ │ ├─ requestsPage()         ││
│ │ └─ notification methods   ││
│ └───────────────────────────┘│
│           │                   │
│ ┌─────────┴─────────────────┐│
│ │                           ││
│ ▼                           ▼│
│ ┌────────────────────────────┐│
│ │ SuppliesController         ││
│ │ ├─ submitRequest()         ││
│ │ ├─ approveRequest()        ││
│ │ ├─ rejectRequest()         ││
│ │ └─ getRequestDetails()     ││
│ └────────────────────────────┘│
│           │                   │
│           │ Database          │
│           │ Operations        │
│           ▼                   │
│ ┌────────────────────────────┐│
│ │ Database (MySQL)           ││
│ │                            ││
│ │ supplies_requests table    ││
│ │ └─ RIS records             ││
│ │                            ││
│ │ notifications table        ││
│ │ └─ Event notifications     ││
│ │                            ││
│ │ employees table            ││
│ │ heads table                ││
│ └────────────────────────────┘│
│                               │
└──────────────────────────────┘
```

## Status Transitions

```
INITIAL STATE: SUBMITTED
═════════════════════════

┌─────────┐
│SUBMITTED│ ◄─── Employee submits RIS form
└────┬────┘
     │
     │ Head reviews & chooses action
     │
   ┌─┴──────────────────┐
   │                    │
   ▼                    ▼
┌─────────┐        ┌──────────┐
│APPROVED │        │ REJECTED │
└────┬────┘        └──────────┘
     │
     │ RIS-YYYY-XXXXX
     │ All signatures filled
     │ PDF available
     │
     └─→ [Can print/download PDF]

```

This architecture ensures a complete, scalable, and maintainable Supplies Request Management System.
