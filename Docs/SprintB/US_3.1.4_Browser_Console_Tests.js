/**
 * US 3.1.4 - Browser Console Tests
 * Copy and paste these functions into the browser console (F12) to test error handling
 * 
 * PREREQUISITES:
 * - Navigate to http://localhost:4200/admin/physical-resources
 * - Make sure you are logged in
 * - Backend should be running on http://localhost:5005
 */

console.log('=== US 3.1.4 Test Functions Loaded ===');

/**
 * Test 1: Simulate 400 Bad Request
 * This will test if the ErrorInterceptor handles 400 errors correctly
 */
async function test400BadRequest() {
    console.log('[TEST] Simulating 400 Bad Request...');
    try {
        const response = await fetch('http://localhost:5005/api/physicalresource', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                Code: '', // Empty code should cause validation error
                Description: '',
                Kind: '',
            })
        });
        
        const data = await response.json();
        console.log('[TEST] Response:', response.status, data);
        
        if (response.status === 400) {
            console.log('✅ 400 Bad Request - Check if error toast appeared!');
        }
    } catch (error) {
        console.error('[TEST] Error:', error);
    }
}

/**
 * Test 2: Simulate 404 Not Found
 * This will test if the ErrorInterceptor handles 404 errors correctly
 */
async function test404NotFound() {
    console.log('[TEST] Simulating 404 Not Found...');
    try {
        const response = await fetch('http://localhost:5005/api/physicalresource/NONEXISTENT-CODE-999', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        console.log('[TEST] Response:', response.status);
        
        if (response.status === 404) {
            console.log('✅ 404 Not Found - Check if error toast appeared!');
            console.log('Expected message: "The requested resource was not found."');
        }
    } catch (error) {
        console.error('[TEST] Error:', error);
    }
}

/**
 * Test 3: Simulate 409 Conflict (Duplicate Code)
 * First, find an existing code, then try to create a duplicate
 */
async function test409Conflict() {
    console.log('[TEST] Simulating 409 Conflict...');
    
    // First, get existing resources to find a code
    try {
        const listResponse = await fetch('http://localhost:5005/api/physicalresource');
        const resources = await listResponse.json();
        
        if (resources.length > 0) {
            const existingCode = resources[0].code;
            console.log('[TEST] Found existing code:', existingCode);
            
            // Try to create with the same code
            const createResponse = await fetch('http://localhost:5005/api/physicalresource', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    Code: existingCode,
                    Description: 'Test Duplicate',
                    Kind: 'Forklift',
                    OperationalCapacityValue: 100,
                    OperationalCapacityUnit: 'kg',
                    AssignedArea: 'Test',
                    Status: 'Active',
                    SetupTimeMinutes: 30
                })
            });
            
            console.log('[TEST] Create response:', createResponse.status);
            
            if (createResponse.status === 409 || createResponse.status === 400) {
                console.log('✅ Conflict detected - Check if error toast appeared!');
                console.log('Expected message: "A conflict occurred..." or duplicate code error');
            }
        } else {
            console.log('❌ No existing resources found. Create one first.');
        }
    } catch (error) {
        console.error('[TEST] Error:', error);
    }
}

/**
 * Test 4: Simulate Network Error (CORS or Network Failure)
 * This will test if the ErrorInterceptor handles network errors
 */
async function testNetworkError() {
    console.log('[TEST] Simulating Network Error...');
    console.log('[TEST] Attempting to connect to invalid URL...');
    
    try {
        const response = await fetch('http://localhost:9999/invalid-endpoint', {
            method: 'GET',
        });
        
        console.log('[TEST] Response:', response.status);
    } catch (error) {
        console.log('✅ Network error caught - Check if error toast appeared!');
        console.log('Expected message: "Network error: ..." or similar');
        console.error('[TEST] Error:', error);
    }
}

/**
 * Test 5: Check if Loading Indicator works
 * This will trigger a reload and you should see "Loading physical resources..."
 */
function testLoadingIndicator() {
    console.log('[TEST] Testing Loading Indicator...');
    console.log('[TEST] Click the "Search" button and watch for "Loading physical resources..." message');
    console.log('[TEST] The loading message should appear briefly, then data should load');
    
    // Try to find and click the search button
    const searchButton = Array.from(document.querySelectorAll('button'))
        .find(btn => btn.textContent.includes('Search'));
    
    if (searchButton) {
        console.log('[TEST] Found Search button, clicking...');
        searchButton.click();
        console.log('✅ Clicked Search button - Watch for loading indicator!');
    } else {
        console.log('❌ Search button not found. Click it manually.');
    }
}

/**
 * Test 6: Check Create Loading Indicator
 * This will fill the form and submit, showing "Creating..." button
 */
function testCreateLoadingIndicator() {
    console.log('[TEST] Testing Create Loading Indicator...');
    console.log('[TEST] Steps:');
    console.log('1. Click "Create" button to open form');
    console.log('2. Fill in all fields');
    console.log('3. Click "Create" button');
    console.log('4. Button should show "Creating..." and be disabled');
    console.log('5. After completion, button returns to "Create"');
}

/**
 * Test 7: Validation Error with Field Details (422)
 * This simulates a backend returning validation errors with field-specific messages
 */
async function test422ValidationError() {
    console.log('[TEST] Simulating 422 Validation Error with Field Details...');
    console.log('[TEST] Note: This depends on backend validation logic');
    
    try {
        const response = await fetch('http://localhost:5005/api/physicalresource', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                Code: 'A', // Too short, should trigger validation
                Description: 'X', // Too short
                Kind: 'InvalidKind',
                OperationalCapacityValue: -1, // Negative, might be invalid
                OperationalCapacityUnit: '',
                AssignedArea: '',
                Status: '',
                SetupTimeMinutes: -5
            })
        });
        
        const data = await response.json();
        console.log('[TEST] Response:', response.status, data);
        
        if (response.status === 422 || response.status === 400) {
            console.log('✅ Validation error - Check if error toast appeared with field details!');
            console.log('Expected: Field-specific error messages');
        }
    } catch (error) {
        console.error('[TEST] Error:', error);
    }
}

/**
 * Run all tests sequentially
 */
async function runAllTests() {
    console.log('\n========================================');
    console.log('🧪 US 3.1.4 - Running All Tests');
    console.log('========================================\n');
    
    console.log('⏳ Test 1: Loading Indicator (manual observation)');
    testLoadingIndicator();
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n⏳ Test 2: 400 Bad Request');
    await test400BadRequest();
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n⏳ Test 3: 404 Not Found');
    await test404NotFound();
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n⏳ Test 4: 409 Conflict (Duplicate)');
    await test409Conflict();
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n⏳ Test 5: Network Error');
    await testNetworkError();
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n⏳ Test 6: 422 Validation Error');
    await test422ValidationError();
    
    console.log('\n========================================');
    console.log('✅ All Tests Completed!');
    console.log('========================================');
    console.log('\n📋 Checklist:');
    console.log('- Did error toasts appear in the top-right corner?');
    console.log('- Were error messages user-friendly (not technical)?');
    console.log('- Did loading indicators appear during operations?');
    console.log('- Did buttons show "Creating..." during create?');
    console.log('- Is the application still functional after errors?');
}

// Export test functions to window for easy access
window.US314Tests = {
    test400BadRequest,
    test404NotFound,
    test409Conflict,
    testNetworkError,
    testLoadingIndicator,
    testCreateLoadingIndicator,
    test422ValidationError,
    runAllTests
};

console.log('\n✅ Test functions loaded!');
console.log('\nAvailable functions:');
console.log('- US314Tests.test400BadRequest()');
console.log('- US314Tests.test404NotFound()');
console.log('- US314Tests.test409Conflict()');
console.log('- US314Tests.testNetworkError()');
console.log('- US314Tests.testLoadingIndicator()');
console.log('- US314Tests.testCreateLoadingIndicator()');
console.log('- US314Tests.test422ValidationError()');
console.log('- US314Tests.runAllTests() // Run all tests\n');

