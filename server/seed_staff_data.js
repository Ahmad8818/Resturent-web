// /**
//  * Seed Staff Test Data
//  * Creates restaurants, branches, and staff members for testing branch isolation
//  * Run with: node seed_staff_data.js
//  */

// const mongoose = require('mongoose');

// // Models
// // Models
// // Models (Pointed accurately into your TypeScript source layout)
// const RestaurantModel = require('./src/models/Restaurant').default || require('./src/models/Restaurant');
// const BranchModel = require('./src/models/Branch').default || require('./src/models/Branch');
// const UserModel = require('./src/models/User').default || require('./src/models/User');
// const StaffProfileModel = require('./src/modules/staff/staff.model').default || require('./src/modules/staff/staff.model');

// const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_app';

// async function seedStaffData() {
//   try {
//     await mongoose.connect(mongoUri);
//     console.log('✅ Connected to MongoDB');

//     // Create test restaurant
//  // Create test restaurant
//     const restaurant = await RestaurantModel.create({
//       name: 'Test Restaurant',
//       slug: 'test-restaurant', // 👈 Added required slug field
//       description: 'Test restaurant for branch isolation',
//       address: 'Test Address',
//       phone: '+92 300 1234567',
//       owner: new mongoose.Types.ObjectId(), // Mock owner
//       status: 'active'
//     });
//     console.log('✅ Created restaurant:', restaurant.name);

//     // Create 3 branches
//   // Create 3 branches
//     const branches = [];
//     for (let i = 1; i <= 3; i++) {
//       const branchLetter = String.fromCharCode(64 + i); // A, B, C
//       const branch = await BranchModel.create({
//         name: `Branch ${branchLetter}`, 
//         slug: `branch-${branchLetter.toLowerCase()}`, // 👈 Added slug field here as well
//         restaurantId: restaurant._id,
//         city: `City ${i}`,
//         address: `Address ${i}`,
//         managerId: null, 
//         status: 'active'
//       });
//       branches.push(branch);
//       console.log(`✅ Created branch: ${branch.name}`);
//     }

//     // Create staff for each branch
//     const staffData = [
//       { name: 'Ahmed Ali', email: 'ahmed@test.com', position: 'waiter', salary: 30000 },
//       { name: 'Fatima Khan', email: 'fatima@test.com', position: 'chef', salary: 50000 },
//       { name: 'Hassan Muhammad', email: 'hassan@test.com', position: 'kitchen', salary: 25000 },
//       { name: 'Amina Malik', email: 'amina@test.com', position: 'cashier', salary: 20000 },
//       { name: 'Omar Saeed', email: 'omar@test.com', position: 'delivery', salary: 18000 },
//     ];

//     let staffCount = 0;
//     for (const branch of branches) {
//       for (const data of staffData) {
//         // Create user
//         const user = await UserModel.create({
//           email: `${data.email.split('@')[0]}_${branch.name}@test.com`,
//           name: data.name,
//           phone: `+92 300 ${Math.floor(Math.random() * 9000000) + 1000000}`,
//           password: 'hashedPassword', // Mock password
//           role: 'staff',
//           status: 'Active',
//           restaurantId: restaurant._id,
//           branchId: branch._id,
//         });

//         // Create staff profile
//         const staffProfile = await StaffProfileModel.create({
//           userId: user._id,
//           restaurantId: restaurant._id,
//           branchId: branch._id,
//           staffType: data.position,
//           position: data.position,
//           employeeCode: `${data.position.slice(0, 2).toUpperCase()}${branch.name.slice(7)}${Math.floor(Math.random() * 1000)}`,
//           joiningDate: new Date(),
//           salary: data.salary,
//           employmentType: 'full_time',
//           status: 'active',
//           createdBy: new mongoose.Types.ObjectId(),
//         });

//         staffCount++;
//         console.log(`  └─ Created staff: ${data.name} in ${branch.name}`);
//       }
//     }

//     console.log(`\n📊 Summary:`);
//     console.log(`  • Restaurant: 1`);
//     console.log(`  • Branches: ${branches.length}`);
//     console.log(`  • Staff Members: ${staffCount}`);
//     console.log(`  • Total Users Created: ${staffCount}`);

//     console.log(`\n🧪 Test Queries:`);
//     console.log(`  1. Get staff for Branch A: db.staffprofiles.find({branchId: "${branches[0]._id}"})`);
//     console.log(`  2. Get staff for Branch B: db.staffprofiles.find({branchId: "${branches[1]._id}"})`);
//     console.log(`  3. Get all staff: db.staffprofiles.find({})`);

//     console.log(`\n✨ Seed complete! Ready for testing.`);
//   } catch (error) {
//     console.error('❌ Error seeding data:', error);
//   } finally {
//     await mongoose.connection.close();
//     console.log('✅ Database connection closed');
//   }
// }

// // Run seed
// seedStaffData();



const mongoose = require('mongoose');

// Models (Resolvers handle both standard TypeScript ESM default and CommonJS exports)
const UserModel = require('./src/models/User').default || require('./src/models/User');
const StaffProfileModel = require('./src/modules/staff/staff.model').default || require('./src/modules/staff/staff.model');

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_app';

// Your Real Live Database Document Target Fields
const EXISTING_RESTAURANT_ID = '69cc21ff174d282a7edb2d50'; 
const EXISTING_BRANCH_ID = '6a30429504d408586a01a19a';     

async function seedStaffData() {
  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    const restaurantId = new mongoose.Types.ObjectId(EXISTING_RESTAURANT_ID);
    const branchId = new mongoose.Types.ObjectId(EXISTING_BRANCH_ID);

    // Staff template dataset to spawn inside your isolation layer
    const staffData = [
      { name: 'Ahmed Ali', email: 'ahmed@test.com', position: 'waiter', salary: 30000 },
      { name: 'Fatima Khan', email: 'fatima@test.com', position: 'chef', salary: 50000 },
      { name: 'Hassan Muhammad', email: 'hassan@test.com', position: 'kitchen', salary: 25000 },
      { name: 'Amina Malik', email: 'amina@test.com', position: 'cashier', salary: 20000 },
      { name: 'Omar Saeed', email: 'omar@test.com', position: 'delivery', salary: 18000 },
    ];

    console.log('🧹 Cleaning old test staff entries for this branch to avoid duplicate keys...');
    
    const testEmailPattern = /_testbranch@test\.com$/;
    
    const oldTestUsers = await UserModel.find({ 
      branchId: branchId,
      email: testEmailPattern 
    });
    
    if (oldTestUsers.length > 0) {
      const oldUserIds = oldTestUsers.map(u => u._id);
      await StaffProfileModel.deleteMany({ userId: { $in: oldUserIds } });
      await UserModel.deleteMany({ _id: { $in: oldUserIds } });
      console.log(`🗑️ Removed ${oldTestUsers.length} previous test accounts.`);
    }

    // 🌟 Inspect what the User schema actually allows for roles
    let assignedRole = 'employee'; // Trying common convention first
    
    const userSchemaPaths = UserModel.schema?.paths?.role;
    if (userSchemaPaths && userSchemaPaths.enumValues && userSchemaPaths.enumValues.length > 0) {
      const validEnums = userSchemaPaths.enumValues;
      console.log(`ℹ️ Detected valid schema roles in your User model: [ ${validEnums.join(', ')} ]`);
      
      // If 'employee' or 'staff' isn't in there, grab whatever standard tier fallback exists
      if (!validEnums.includes(assignedRole)) {
        if (validEnums.includes('user')) assignedRole = 'user';
        else if (validEnums.includes('staff')) assignedRole = 'staff'; // fallback check
        else assignedRole = validEnums[0]; // absolute fallback to whatever is first
      }
    }

    let staffCount = 0;
    console.log(`🚀 Seeding test staff using calculated role: "${assignedRole}"...`);

    for (const data of staffData) {
      const targetEmail = `${data.email.split('@')[0]}_testbranch@test.com`;

      // 1. Create User Core Document
      const user = await UserModel.create({
        email: targetEmail,
        name: data.name,
        phone: `+92 300 ${Math.floor(Math.random() * 9000000) + 1000000}`,
        password: 'hashedPassword', 
        role: assignedRole, // Uses the automatically resolved valid string
        status: 'Active',
        restaurantId: restaurantId,
        branchId: branchId,
      });

      // 2. Create Linked Operational Staff Profile 
      await StaffProfileModel.create({
        userId: user._id,
        restaurantId: restaurantId,
        branchId: branchId,
        staffType: data.position,
        position: data.position,
        employeeCode: `${data.position.slice(0, 2).toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`,
        joiningDate: new Date(),
        salary: data.salary,
        employmentType: 'full_time',
        status: 'active',
        createdBy: new mongoose.Types.ObjectId(), 
      });

      staffCount++;
      console.log(`  └─ Created staff profile: ${data.name} (${data.position})`);
    }

    console.log(`\n✨ Seed complete! Successfully registered ${staffCount} personnel accounts.`);

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('✅ Database connection closed');
  }
}

seedStaffData();
