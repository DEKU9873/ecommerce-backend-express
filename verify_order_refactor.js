const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5000/api';
let authToken = '';

// Test scenarios
async function testOrderCreation() {
    console.log('🧪 Testing Order Creation Refactor\n');
    console.log('='.repeat(60));

    try {
        // Test 1: Missing cartId
        console.log('\n📋 Test 1: Missing cartId (should fail with 400)');
        try {
            await axios.post(`${BASE_URL}/orders`, {
                addressId: '507f1f77bcf86cd799439011',
                paymentMethod: 'cash'
            }, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log('❌ FAILED: Should have returned 400 error');
        } catch (error) {
            if (error.response?.status === 400 && error.response?.data?.message?.includes('cartId')) {
                console.log('✅ PASSED: Correctly returned 400 with cartId error');
                console.log(`   Message: ${error.response.data.message}`);
            } else {
                console.log(`❌ FAILED: Unexpected error - ${error.response?.status} ${error.response?.data?.message}`);
            }
        }

        // Test 2: Missing addressId
        console.log('\n📋 Test 2: Missing addressId (should fail with 400)');
        try {
            await axios.post(`${BASE_URL}/orders`, {
                cartId: '507f1f77bcf86cd799439011',
                paymentMethod: 'cash'
            }, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log('❌ FAILED: Should have returned 400 error');
        } catch (error) {
            if (error.response?.status === 400 && error.response?.data?.message?.includes('addressId')) {
                console.log('✅ PASSED: Correctly returned 400 with addressId error');
                console.log(`   Message: ${error.response.data.message}`);
            } else {
                console.log(`❌ FAILED: Unexpected error - ${error.response?.status} ${error.response?.data?.message}`);
            }
        }

        // Test 3: Invalid cartId (non-existent)
        console.log('\n📋 Test 3: Invalid cartId (should fail with 404)');
        try {
            await axios.post(`${BASE_URL}/orders`, {
                cartId: '507f1f77bcf86cd799439011',
                addressId: '507f1f77bcf86cd799439012',
                paymentMethod: 'cash'
            }, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log('❌ FAILED: Should have returned 404 error');
        } catch (error) {
            if (error.response?.status === 404 && error.response?.data?.message?.includes('السلة')) {
                console.log('✅ PASSED: Correctly returned 404 for non-existent cart');
                console.log(`   Message: ${error.response.data.message}`);
            } else {
                console.log(`⚠️  Got error: ${error.response?.status} - ${error.response?.data?.message}`);
            }
        }

        // Test 4: Verify shippingAddress is no longer accepted
        console.log('\n📋 Test 4: Sending shippingAddress object (should be ignored/fail)');
        try {
            await axios.post(`${BASE_URL}/orders`, {
                shippingAddress: {
                    fullName: 'Test User',
                    phoneNumber: '1234567890',
                    city: 'Test City',
                    address: 'Test Address',
                    postalCode: '12345'
                },
                paymentMethod: 'cash'
            }, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log('❌ FAILED: Should have returned 400 error for missing cartId');
        } catch (error) {
            if (error.response?.status === 400 && error.response?.data?.message?.includes('cartId')) {
                console.log('✅ PASSED: Correctly rejected request without cartId');
                console.log(`   Message: ${error.response.data.message}`);
            } else {
                console.log(`❌ FAILED: Unexpected error - ${error.response?.status} ${error.response?.data?.message}`);
            }
        }

        console.log('\n' + '='.repeat(60));
        console.log('✨ Verification Complete!\n');
        console.log('📝 Summary:');
        console.log('   - cartId is now required');
        console.log('   - addressId is now required');
        console.log('   - shippingAddress object is no longer accepted');
        console.log('   - Proper error messages are returned\n');

    } catch (error) {
        console.error('❌ Unexpected error:', error.message);
    }
}

// Instructions
console.log('📖 Order Creation Verification Script\n');
console.log('This script tests the refactored createOrder endpoint.');
console.log('The endpoint now STRICTLY requires cartId and addressId.\n');
console.log('⚠️  To run this script:');
console.log('   1. Make sure the server is running (npm run dev)');
console.log('   2. Set your auth token in the script (line 5)');
console.log('   3. Run: node verify_order_refactor.js\n');
console.log('💡 Note: These tests use invalid IDs to verify error handling.');
console.log('   For full testing, use real cartId and addressId from your database.\n');

// Uncomment to run (after setting auth token)
// testOrderCreation();

module.exports = { testOrderCreation };
