# Supplies Management System - Quick Start Guide

## What's New

The supplies management system has been fully implemented with the following capabilities:

### For Employees
✅ Submit requests
✅ View all submitted requests
✅ Receive notifications when requests are approved or rejected
✅ Print and download approved requests as PDF
✅ See rejection reasons

### For Supplies Head
✅ Receive notifications for new requests
✅ View all pending, approved, and rejected requests
✅ Approve requests with auto-generated request numbers
✅ Reject requests with custom reasons
✅ Print and download approved requests as PDF
✅ See pending request count on dashboard

### System Integration
✅ Real-time notifications
✅ Professional PDF generation
✅ Database persistence
✅ Multi-user support
✅ Role-based access control

## How to Use

### As an Employee

1. **Navigate to Supplies Request**
   - Go to Employee Dashboard
   - Click "Supplies" category
   - Or go directly to `/employee/supplies/request`

2. **Create a New Request**
   - Fill in entity name, division, office
   - Add items to the requisition (stock no., description, quantity, etc.)
   - Enter purpose
   - Click "Submit Request"
   - You'll see a success message

3. **Track Your Requests**
   - Click "My Requests" button to see all your submitted requests
   - View request details by clicking "View"
   - Check status: Submitted (yellow), Approved (green), Rejected (red)

4. **When Request is Approved**
   - You'll receive an "Request Approved" notification
   - Click notification to go to your supplies page
   - Find the approved request in your list
   - Click "View" to see full details
   - Click "Print PDF" to open in browser for printing
   - Click "Download PDF" to save to your computer

5. **When Request is Rejected**
   - You'll receive an "Request Rejected" notification
   - Click notification to see the rejection reason
   - Reason is visible in the request details modal

### As a Supplies Head

1. **Navigate to Supplies Requests**
   - Go to Head Dashboard
   - Click "Supplies" category
   - Or go directly to `/head/supplies/requests`
   - Or click on "New Request" notification

2. **Review Pending Requests**
   - Look at "Pending" tab (yellow count shows number pending)
   - Each row shows employee name, entity, date submitted
   - Click "View" to open detailed modal

3. **Approve a Request**
   - Open a pending request modal
   - (Optional) Add approval notes
   - Click "Approve" button
   - System will:
     - Auto-generate request number (e.g., RIS-2026-00001)
     - Populate your name in approved_by, issued_by, received_by fields
     - Change status to "approved"
     - Send notification to employee
   - Modal will close and list will refresh

4. **Reject a Request**
   - Open a pending request modal
   - Type rejection reason (required)
   - Click "Reject" button
   - System will:
     - Save rejection reason
     - Change status to "rejected"
     - Send notification to employee
   - Modal will close and list will refresh

5. **Print/Download Approved Requests**
   - Go to "Approved" tab
   - Click "View" on an approved request
   - You'll see "Print PDF" and "Download PDF" buttons
   - Click "Print PDF" to open in browser (can then print to PDF or physical printer)
   - Click "Download PDF" to save file to downloads folder
   - PDF shows all details including request number and all signatures

6. **View Rejected Requests**
   - Go to "Rejected" tab
   - Click "View" to see rejection reason you provided
   - You'll see buttons to print/download if needed

## Database Updates Made

✅ Updated `headDashboard()` method to include supplies pending count
✅ Updated `requestsPage()` method to handle supplies requests
✅ All database tables and migrations already in place

## Key Files

**Backend:**
- `app/Http/Controllers/SuppliesController.php` - All business logic
- `app/Http/Controllers/CustomAuthController.php` - Dashboard and page routing
- `routes/web.php` - All endpoints defined

**Frontend:**
- `resources/js/Pages/Employee/SuppliesPage.jsx` - Employee interface
- `resources/js/Pages/Head/SuppliesRequests.jsx` - Head interface
- `resources/js/Components/Header.jsx` - Notification handling

**Database:**
- `database/migrations/2026_02_03_150000_create_supplies_requests_table.php`
- `supplies_requests` table

## API Endpoints

### Employee/Head Routes
- `GET /employee/supplies/request` - Employee supplies page
- `GET /head/supplies/requests` - Head supplies management

### API Endpoints
- `POST /supplies/submit` - Submit new request
- `POST /supplies/approve` - Approve request (head only)
- `POST /supplies/reject` - Reject request (head only)
- `GET /supplies/details/{id}` - Get request details
- `GET /head/supplies/requests` - Get all requests for head view

### Notifications
- `GET /notifications` - Get user's notifications
- `POST /notifications/read` - Mark single notification as read
- `POST /notifications/read-all` - Mark all notifications as read

## Notification Types

### supplies_request
- **Who receives**: Supplies head(s)
- **Trigger**: Employee submits request
- **Action**: Navigate to `/head/supplies/requests`

### supplies_approved
- **Who receives**: Employee who submitted
- **Trigger**: Supplies head approves request
- **Action**: Navigate to `/employee/supplies/request`
- **Includes**: Request number in message

### supplies_rejected
- **Who receives**: Employee who submitted
- **Trigger**: Supplies head rejects request
- **Action**: Navigate to `/employee/supplies/request`

## PDF Features

✅ Professional layout matching government forms
✅ Print to physical printer
✅ Export as PDF file
✅ Includes all form data
✅ Shows all signature fields
✅ Works in all modern browsers
✅ Automatically named (e.g., RIS_RIS-2026-00001.pdf)

## Testing the System

1. **Test as Employee:**
   - Login as employee
   - Navigate to supplies request
   - Fill and submit form
   - Check if head receives notification

2. **Test as Head:**
   - Check if you received "New Request" notification
   - Go to supplies requests page
   - View the request
   - Test approve (with optional notes)
   - Verify request number was generated
   - Test print and download PDF

3. **Test Notification:**
   - After head approves
   - Login back as employee
   - Check if you received approval notification
   - Click notification
   - Should go to your supplies page
   - View approved request and PDF options

## Troubleshooting

**Issue**: Head not receiving notifications
- **Check**: Ensure head's department is set to "Supplies" in database
- **Check**: Notifications table has entries for the submission

**Issue**: Request number not generating
- **Check**: Database has supplies_requests table with correct schema
- **Check**: approved_by, issued_by, received_by fields in JSON format

**Issue**: PDF not downloading
- **Check**: Browser allows downloads
- **Check**: JavaScript enabled
- **Check**: Browser console for errors

**Issue**: Approval/Rejection not working
- **Check**: CSRF token present in meta tag
- **Check**: Head has proper permissions (department = 'Supplies')
- **Check**: Network requests succeeding (check browser console)

## Security Notes

- Session-based authentication required
- CSRF token validation on all forms
- Role-based access control (employees can't approve, heads can't submit as regular user)
- Users only see their own requests (employees) or all requests (supplies head)
- Input validation on all form submissions

## Future Enhancements

- Email notifications
- Batch operations
- Search and advanced filtering
- Request modification workflow
- Integration with inventory system
- Mobile-friendly improvements
