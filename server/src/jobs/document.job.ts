// import StaffProfileModel from '../modules/staff/staff.model';
// import UserModel from '../models/User';
// import { documentQueue, registerJob } from './queue';
// import { sendEmail } from '../utils/email';

// export const registerDocumentJob = () => {
//     registerJob('CheckDocumentExpiry', documentQueue, async (job) => {
//         console.log('📅 Running daily CheckDocumentExpiry job...');
        
//         const thirtyDaysFromNow = new Date();
//         thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

//         // Find staff profiles with any document expiring in <= 30 days and not yet notified/expired
//         const staffWithExpiringDocs = await StaffProfileModel.find({
//             'documents.expiryDate': { $lte: thirtyDaysFromNow, $gt: new Date() },
//             status: 'active'
//         }).populate({
//             path: 'userId',
//             model: UserModel,
//             select: 'email name'
//         });

//         console.log(`[CheckDocumentExpiry] Found ${staffWithExpiringDocs.length} staff profiles with expiring documents.`);

//         let processedCount = 0;
//         for (const staff of staffWithExpiringDocs) {
//             const userObj = staff.userId as any;
//             if (!userObj || !userObj.email) continue;

//             const expiringDocs = staff.documents.filter(d => 
//                 d.expiryDate && d.expiryDate <= thirtyDaysFromNow && d.expiryDate > new Date()
//             );

//             for (const doc of expiringDocs) {
//                 // Send email warning
//                 await sendEmail({
//                     to: userObj.email,
//                     subject: `⚠️ Document Expiration Warning – ${doc.type.toUpperCase()}`,
//                     html: `
//                         <h3>Dear ${userObj.name},</h3>
//                         <p>This is a notification that your registered document of type <strong>${doc.type.toUpperCase()}</strong> (Expiry Date: ${doc.expiryDate?.toDateString()}) is expiring soon (within 30 days).</p>
//                         <p>Please contact your branch manager to upload an updated version.</p>
//                         <p>Best regards,<br/>Restaurant Management SaaS</p>
//                     `
//                 });
//             }
//             processedCount++;
//         }

//         return { processedCount };
//     });
// };
