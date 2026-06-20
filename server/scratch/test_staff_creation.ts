/**
 * Test script for validating staff creation with flexible schema
 * Run with: npx ts-node scratch/test_staff_creation.ts
 */

import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

// Mock data for testing
const testRestaurantId = '67b5c1f8e4b2c8d9f1e2a3b4'; // Replace with actual from DB
const testBranchId = '67b5c2f8e4b2c8d9f1e2a3c5'; // Replace with actual from DB
const testToken = 'your_jwt_token_here'; // Replace with actual token from login

async function testStaffCreation() {
  try {
    console.log('🧪 Testing Staff Creation with Flexible Schema...\n');

    // Test 1: Create staff with minimal fields (should auto-generate employeeCode)
    console.log('Test 1: Minimal fields (name + email only)');
    const response1 = await axios.post(
      `${API_URL}/staff`,
      {
        name: 'Ahmed Ali',
        email: 'ahmed@restaurant.com',
        phone: '+92 300 1234567',
        position: 'waiter',
        joiningDate: new Date().toISOString(),
        branchId: testBranchId,
      },
      {
        headers: {
          'Authorization': `Bearer ${testToken}`,
          'x-branch-id': testBranchId,
          'x-restaurant-id': testRestaurantId,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('✅ Created:', response1.data.data);
    console.log('Employee Code Generated:', response1.data.data.employeeCode);
    console.log('Staff Type Mapped:', response1.data.data.staffType);

    // Test 2: Create staff with full details
    console.log('\nTest 2: Full details (name + email + position + salary + address)');
    const response2 = await axios.post(
      `${API_URL}/staff`,
      {
        name: 'Fatima Khan',
        email: 'fatima@restaurant.com',
        phone: '+92 321 9876543',
        position: 'chef',
        salary: 50000,
        joiningDate: new Date().toISOString(),
        address: '123 Restaurant Lane, Karachi',
        employmentType: 'full_time',
        emergencyContact: {
          name: 'Muhammad Khan',
          relationship: 'Brother',
          phone: '+92 322 1111111'
        },
        branchId: testBranchId,
      },
      {
        headers: {
          'Authorization': `Bearer ${testToken}`,
          'x-branch-id': testBranchId,
          'x-restaurant-id': testRestaurantId,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('✅ Created:', response2.data.data);
    console.log('Emergency Contact:', response2.data.data.emergencyContact);

    // Test 3: Get staff list for current branch
    console.log('\nTest 3: Fetch staff list for branch');
    const listResponse = await axios.get(
      `${API_URL}/staff?page=1&limit=10`,
      {
        headers: {
          'Authorization': `Bearer ${testToken}`,
          'x-branch-id': testBranchId,
          'x-restaurant-id': testRestaurantId,
        }
      }
    );
    console.log('✅ Staff List:', listResponse.data.data);

    console.log('\n🎉 All tests passed!');
  } catch (error: any) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
    console.error('Full error:', error.response?.data?.error);
  }
}

// Run tests
testStaffCreation();
