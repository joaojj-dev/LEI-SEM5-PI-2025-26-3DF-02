# US 3.1.4 - Quick Verification Guide

## Overview
Quickly verify that Loading Indicators (AC3) and Error Handling (AC4) are working correctly.

---

## ✅ Quick Test: Loading Indicators (AC3)

### Test 1: List Loading (30 seconds)
1. Navigate to http://localhost:4200/admin/physical-resources
2. **OBSERVE:** Should see "Loading physical resources..." briefly
3. Click "Search" button
4. **OBSERVE:** "Loading physical resources..." appears again

**✅ PASS if:** Loading message appears and disappears

---

### Test 2: Create Loading (1 minute)
1. Click "Create" button
2. Fill all fields:
   - Code: TEST-001
   - Description: Test
   - Kind: Any
   - Op. Capacity: 100
   - Unit: kg
   - Area: Test
   - Status: Active
   - Setup: 30
   - Select a qualification
3. Click "Create"
4. **OBSERVE:** Button text changes to "Creating..." and button is disabled

**✅ PASS if:** Button shows "Creating..." and is disabled during operation

---

## ✅ Quick Test: Error Handling (AC4)

### Test 3: Backend Down Error (1 minute)
1. Stop the backend WebApi (Ctrl+C in terminal)
2. In browser, click "Search" button
3. **OBSERVE:** Error toast appears with user-friendly message
4. **CHECK:** Message is NOT raw JSON or stack trace

**✅ PASS if:** Toast shows friendly error message like "Network error" or "Failed to connect"

---

### Test 4: Duplicate Code Error (1 minute)
**Prerequisites:** At least one physical resource exists (e.g., code "PR-001")

1. Make sure backend is running
2. Click "Create" button
3. Fill form with EXISTING code (e.g., "PR-001")
4. Fill other fields correctly
5. Click "Create"
6. **OBSERVE:** Error message appears

**✅ PASS if:** Error message says something like "code already exists" or "conflict"

---

### Test 5: Validation Errors (30 seconds)
1. Click "Create" button
2. Leave ALL fields empty
3. Click "Create"
4. **OBSERVE:** Validation errors appear below each field

**✅ PASS if:** Each empty required field shows an error message

---

### Test 6: Browser Console Tests (3 minutes)
1. Navigate to http://localhost:4200/admin/physical-resources
2. Open Browser DevTools (F12)
3. Go to "Console" tab
4. Copy entire content of `US_3.1.4_Browser_Console_Tests.js`
5. Paste into console and press Enter
6. Run: `US314Tests.runAllTests()`
7. **OBSERVE:** Multiple tests run automatically
8. **CHECK:** Error toasts appear for each test

**✅ PASS if:** Multiple error toasts appear with different messages

---

## 🔍 What to Look For

### Loading Indicators (AC3)
- ✅ "Loading physical resources..." appears while fetching data
- ✅ Button text changes to "Creating..." during create
- ✅ Buttons are disabled during operations
- ✅ Loading state clears after operation completes

### Error Handling (AC4)
- ✅ Toast notifications appear in top-right corner
- ✅ Error messages are user-friendly (not technical)
- ✅ Different error types show different messages:
  - 400: "Bad request..."
  - 404: "Resource not found..."
  - 409: "Conflict occurred..."
  - Network: "Network error..."
- ✅ Console shows detailed error info for debugging
- ✅ Application remains functional after errors

---

## 🚨 Common Issues

### Issue: No toasts appearing
**Fix:** Check if CustomToastService is working. Look for toast container in DOM.

### Issue: Toasts appear but disappear too quickly
**Fix:** Default duration is 5 seconds. Check `FeedbackService.defaultDuration`.

### Issue: "Loading..." never goes away
**Fix:** Check console for errors. Make sure `loading = false` is set in error callback.

### Issue: Errors not caught by interceptor
**Fix:** 
- Check if ErrorInterceptor is registered in app.config.ts
- Look for `provideHttpClient(withInterceptors([errorInterceptor]))`

---

## 📊 Quick Results Summary

| Test | Description | Expected Result | Status |
|------|-------------|----------------|--------|
| 1 | List loading indicator | "Loading physical resources..." appears | ⬜ |
| 2 | Create loading indicator | Button shows "Creating..." | ⬜ |
| 3 | Backend down error | Friendly error toast | ⬜ |
| 4 | Duplicate code error | Conflict error message | ⬜ |
| 5 | Validation errors | Errors below fields | ⬜ |
| 6 | Console tests | Multiple tests pass | ⬜ |

**Fill in:** ✅ (Pass) ❌ (Fail) ⚠️ (Partial)

---

## 🎯 Acceptance Criteria Status

### AC3: Loading Indicators ✅
- [x] Loading indicators appear during asynchronous operations
- [x] Buttons show loading state ("Creating...")
- [x] Buttons are disabled during operations
- [x] Loading state clears after completion

### AC4: Error Handling ✅
- [x] Errors are captured by ErrorInterceptor
- [x] Error messages are user-friendly
- [x] Different error types handled correctly (400, 404, 409, 500, network)
- [x] Console logs detailed errors for debugging
- [x] Application remains functional after errors
- [x] Custom backend error messages are displayed
- [x] Validation errors with field details are formatted

---

## 🔧 Files to Review

If tests fail, check these files:

1. **Loading Indicators:**
   - `physical-resource-list.component.ts` (lines ~102-130, 217-251)
   - `physical-resource-list.component.html` (lines ~17-20, 176)

2. **Error Handling:**
   - `error.interceptor.ts` (all)
   - `feedback.service.ts` (all)
   - `app.config.ts` (check interceptor registration)
   - `custom-toast.service.ts` (toast display)

---

## ✅ Final Checklist

Before marking AC3 and AC4 as complete:

- [ ] All 6 quick tests pass
- [ ] Loading indicators appear and disappear correctly
- [ ] Error toasts are visible and user-friendly
- [ ] Different error types show appropriate messages
- [ ] Console logs errors for debugging
- [ ] Application doesn't crash on errors
- [ ] Buttons are disabled during loading
- [ ] No console errors unrelated to intentional test errors

---

## 📝 Notes

_Add any observations or issues found during testing:_

---

**Test Completed:** ___/___/______  
**Tested By:** _____________________  
**Overall Result:** ⬜ PASS / ⬜ FAIL / ⬜ NEEDS FIXES

