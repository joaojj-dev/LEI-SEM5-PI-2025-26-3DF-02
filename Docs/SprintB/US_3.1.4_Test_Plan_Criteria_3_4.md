# US 3.1.4 - Test Plan for Acceptance Criteria 3 & 4

**User Story:** As a System User, I want to receive clear feedback when actions succeed or fail in the SPA, so that I understand what happened and can react accordingly.

---

## Acceptance Criterion 3: Loading Indicators
**Description:** Loading indicators must be used during asynchronous operations.

### Test Cases

#### TC3.1: Loading indicator during list fetch
**Preconditions:** User is logged in and navigates to Physical Resources page
**Steps:**
1. Navigate to http://localhost:4200/admin/physical-resources
2. Observe the page while it loads
3. Click "Search" button to reload

**Expected Results:**
- ✅ "Loading physical resources..." message appears while data is being fetched
- ✅ Loading message disappears when data is loaded
- ✅ `loading = true` during HTTP request
- ✅ `loading = false` after HTTP request completes (success or error)

**Implementation Details:**
- Variable: `loading: boolean` in component
- Template: `<div *ngIf="loading" class="empty">Loading physical resources...</div>`
- Code: Sets `loading = true` before API call, `loading = false` in next/error callbacks

---

#### TC3.2: Loading indicator during create operation
**Preconditions:** User is logged in and on Physical Resources page
**Steps:**
1. Click "Create" button to open create form
2. Fill in all required fields correctly:
   - Code: "TEST-LOAD-001"
   - Description: "Test Loading Indicator"
   - Kind: Select any kind
   - Operational Capacity Value: 100
   - Operational Capacity Unit: "kg"
   - Assigned Area: "Area A"
   - Status: "Active"
   - Setup Time: 30
   - Select at least one qualification
3. Click "Create" button
4. Observe the button text during the operation

**Expected Results:**
- ✅ Button shows "Creating..." during HTTP request
- ✅ Button is disabled during creation (`[disabled]="createLoading"`)
- ✅ Button returns to "Create" after operation completes
- ✅ `createLoading = true` during request
- ✅ `createLoading = false` after completion

**Implementation Details:**
- Variable: `createLoading: boolean` in component
- Template: `<button [disabled]="createLoading">{{createLoading ? 'Creating...' : 'Create'}}</button>`
- Code: Sets `createLoading = true` before create API call, `createLoading = false` in next/error

---

#### TC3.3: Loading prevents double-submit
**Preconditions:** User is logged in and on Physical Resources page with create form open
**Steps:**
1. Fill in all required fields correctly
2. Click "Create" button
3. Quickly try to click "Create" button again before operation completes

**Expected Results:**
- ✅ Button is disabled after first click
- ✅ Second click does nothing
- ✅ Only one HTTP request is sent
- ✅ Operation completes successfully

---

## Acceptance Criterion 4: Error Handling
**Description:** Errors (e.g. due API calls) must be captured and displayed in a user-friendly format.

### Test Cases

#### TC4.1: Network error handling (Backend down)
**Preconditions:** Backend API is stopped/unavailable
**Steps:**
1. Stop the backend: Kill the WebApi process
2. Navigate to http://localhost:4200/admin/physical-resources
3. Try to load the page
4. Observe error message

**Expected Results:**
- ✅ Toast notification appears with error message
- ✅ Error message is user-friendly (not raw JSON or stack trace)
- ✅ Message mentions network/connection issue
- ✅ Console shows detailed error for debugging
- ✅ ErrorInterceptor catches the error
- ✅ FeedbackService.showError() is called

**Implementation Details:**
- ErrorInterceptor intercepts HTTP errors
- Converts technical errors to user-friendly messages
- Displays via FeedbackService
- Console.error logs full details

---

#### TC4.2: 404 Not Found error
**Preconditions:** Backend is running, user is logged in
**Steps:**
1. Navigate to Physical Resources page
2. Using browser DevTools, modify a GET request to use invalid ID
3. Or: Try to edit a resource that doesn't exist

**Expected Results:**
- ✅ Toast shows: "The requested resource was not found."
- ✅ Error does not crash the application
- ✅ User can continue using the application

---

#### TC4.3: 400 Bad Request error
**Preconditions:** Backend is running, user is logged in
**Steps:**
1. Open create form
2. Using browser console, bypass validation and send invalid data:
   ```javascript
   // In console: Force invalid request
   fetch('http://localhost:5005/api/physicalresource', {
     method: 'POST',
     headers: {'Content-Type': 'application/json'},
     body: JSON.stringify({Code: '', Description: ''})
   })
   ```

**Expected Results:**
- ✅ Toast shows error message
- ✅ Message is user-friendly: "Bad request. Please check your input and try again."
- ✅ If backend returns validation errors, they are displayed
- ✅ Application remains functional

---

#### TC4.4: 409 Conflict error (duplicate code)
**Preconditions:** Backend is running, a resource with code "EXISTING-001" exists
**Steps:**
1. Open create form
2. Fill in fields with code "EXISTING-001" (an existing code)
3. Click "Create"

**Expected Results:**
- ✅ Toast shows: "A conflict occurred. The resource may already exist."
- ✅ Inline error shows: "A resource with that code already exists."
- ✅ Both frontend validation and backend error are handled
- ✅ Form remains open with entered data
- ✅ User can correct the code and retry

---

#### TC4.5: 500 Internal Server Error
**Preconditions:** Backend is running, user is logged in
**Steps:**
1. Trigger a server error (e.g., database issue, null reference)
2. Observe error handling

**Expected Results:**
- ✅ Toast shows: "An unexpected error occurred. Please try again later."
- ✅ Error message does not expose internal details (security)
- ✅ Console logs full error for debugging
- ✅ User is not blocked from continuing

---

#### TC4.6: Custom backend error messages
**Preconditions:** Backend returns custom error with message field
**Steps:**
1. Trigger an operation that returns a custom backend error
2. Example: Backend validation fails and returns:
   ```json
   {
     "message": "Qualification with ID 999 does not exist",
     "statusCode": 400
   }
   ```

**Expected Results:**
- ✅ Toast displays the custom message from backend
- ✅ Message is clear and actionable
- ✅ ErrorInterceptor extracts message from error.error.message
- ✅ User understands what went wrong

---

#### TC4.7: Validation error details (422 Unprocessable Entity)
**Preconditions:** Backend returns validation errors with field details
**Steps:**
1. Send invalid data that fails backend validation
2. Backend returns:
   ```json
   {
     "type": "ValidationProblem",
     "title": "One or more validation errors occurred.",
     "status": 422,
     "errors": {
       "Code": ["Code is required"],
       "Description": ["Description must be at least 3 characters"]
     }
   }
   ```

**Expected Results:**
- ✅ Toast shows main title: "One or more validation errors occurred."
- ✅ Toast includes field-specific errors:
   - "Code: Code is required"
   - "Description: Description must be at least 3 characters"
- ✅ ErrorInterceptor formats ValidationProblemDetails correctly
- ✅ User knows exactly which fields have issues

---

#### TC4.8: Timeout error
**Preconditions:** Backend is slow or network is poor
**Steps:**
1. Simulate a timeout (e.g., backend takes > 30s to respond)
2. Or: Use browser DevTools to throttle network to "Slow 3G"
3. Try to load data or create a resource

**Expected Results:**
- ✅ Loading indicator shows during long wait
- ✅ Eventually, timeout error is caught
- ✅ Toast shows: "Network error: Request timed out" (or similar)
- ✅ Application remains functional after timeout

---

## Test Execution Checklist

### Setup
- [ ] Backend WebApi is running on http://localhost:5005
- [ ] Frontend is running on http://localhost:4200
- [ ] User is logged in with valid credentials
- [ ] At least one qualification exists in the system
- [ ] At least one physical resource exists for testing updates

### Criterion 3: Loading Indicators
- [ ] TC3.1: Loading during list fetch works
- [ ] TC3.2: Loading during create shows "Creating..."
- [ ] TC3.3: Double-submit is prevented by loading state

### Criterion 4: Error Handling
- [ ] TC4.1: Network error (backend down) shows friendly message
- [ ] TC4.2: 404 error handled gracefully
- [ ] TC4.3: 400 bad request handled
- [ ] TC4.4: 409 conflict (duplicate code) handled
- [ ] TC4.5: 500 server error handled
- [ ] TC4.6: Custom backend messages displayed
- [ ] TC4.7: Validation errors with field details formatted correctly
- [ ] TC4.8: Timeout handled gracefully

---

## Code Verification

### Loading Indicators Implementation
**Files to check:**
- ✅ `physical-resource-list.component.ts`:
  - `loading: boolean = false;`
  - `createLoading: boolean = false;`
  - Sets loading flags before/after HTTP calls
  
- ✅ `physical-resource-list.component.html`:
  - `<div *ngIf="loading">Loading physical resources...</div>`
  - `<button [disabled]="createLoading">{{createLoading ? 'Creating...' : 'Create'}}</button>`

### Error Handling Implementation
**Files to check:**
- ✅ `error.interceptor.ts`:
  - Implements `HttpInterceptor`
  - `catchError()` in intercept method
  - `handleHttpError()` extracts user-friendly messages
  - Calls `feedbackService.showError()`
  - Handles different status codes (400, 401, 403, 404, 409, 422, 500)
  - Extracts custom backend error messages
  - Formats ValidationProblemDetails

- ✅ `feedback.service.ts`:
  - `showError(message: string)` method
  - Uses CustomToastService for visibility
  - Logs to console

- ✅ `app.config.ts` (or providers):
  - ErrorInterceptor registered: `provideHttpClient(withInterceptors([...]))`

---

## Manual Testing Notes

### What to observe:
1. **Console logs:** Check for US 3.1.4 debug messages
2. **Toast notifications:** Appear in top-right corner (CustomToastService)
3. **Button states:** Disabled during loading, text changes
4. **Page state:** Loading messages, data appears after load completes
5. **Error messages:** User-friendly, not technical jargon

### Browser DevTools:
- **Network tab:** Monitor HTTP requests, response codes, timing
- **Console tab:** Check for error logs, debug messages
- **Throttling:** Test slow networks (Network tab > Throttling > Slow 3G)

---

## Status: READY FOR TESTING ✅

All implementation code is in place. Execute the test cases above to verify the implementation meets the acceptance criteria.

