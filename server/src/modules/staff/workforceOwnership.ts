import { ClientSession, Types } from 'mongoose';
import { workforceRoles } from '../../repositories/user.repository';
import User from '../../models/User';
import Restaurant from '../../models/Restaurant';
import Branch from '../../models/Branch';
import AppError from '../../utils/AppError';
import Staff from './staff.model';

type Id = Types.ObjectId | string;
type Subject = { staffProfileId: Types.ObjectId; userId: Types.ObjectId };
type BranchRecord = Subject & { restaurantId: Types.ObjectId; branchId: Types.ObjectId };

function employeeMatch(restaurantId: Id, branchId: Id, staffProfileId: Id) {
  return {
    role: { $in: [...workforceRoles] },
    restaurantId: { $in: [restaurantId, null] },
    $and: [
      { staffProfileId: { $in: [staffProfileId, null] } },
      { $or: [{ branchId }, { branchId: null, staffProfileId }] },
    ],
  };
}

export async function requireEmployee(restaurantId: Id, branchId: Id, staffProfileId: Id, session?: ClientSession) {
  const staff = await Staff.findOne({ _id: staffProfileId, restaurantId, branchId })
    .select('userId').session(session ?? null).lean();
  if (!staff || !await User.exists({ _id: staff.userId, ...employeeMatch(restaurantId, branchId, staff._id) })
    .session(session ?? null)) throw new AppError('Staff profile not found in this branch.', 404);
  return staff;
}

// Match both sides of legacy HR references before counting, paging or mutating records.
export async function employeeRecordFilter(tenant: Id, branch: Id, staffId?: Id) {
  const restaurantId = new Types.ObjectId(tenant), branchId = new Types.ObjectId(branch);
  const profiles = await Staff.aggregate<Subject>([
    { $match: { restaurantId, branchId, ...(staffId ? { _id: new Types.ObjectId(staffId) } : {}) } },
    { $lookup: { from: User.collection.name, localField: 'userId', foreignField: '_id',
      let: { profile: '$_id' }, pipeline: [
        { $match: { role: { $in: [...workforceRoles] }, restaurantId: { $in: [restaurantId, null] },
          $expr: { $and: [
            { $in: [{ $ifNull: ['$staffProfileId', null] }, [null, '$$profile']] },
            { $or: [{ $eq: ['$branchId', branchId] }, { $and: [
              { $eq: [{ $ifNull: ['$branchId', null] }, null] }, { $eq: ['$staffProfileId', '$$profile'] },
            ] }] },
          ] } } }, { $project: { _id: 1 } },
      ], as: 'employee' } },
    { $match: { 'employee.0': { $exists: true } } },
    { $project: { _id: 0, staffProfileId: '$_id', userId: 1 } },
  ]);
  return { restaurantId, branchId, $and: [profiles.length ? { $or: profiles } : { _id: { $in: [] } }] };
}

export function employeeReferences(restaurantId: Id, branchId: Id, nestedUser = false) {
  const localEmployee = { role: { $in: [...workforceRoles] }, restaurantId: { $in: [restaurantId, null] },
    branchId: { $in: [branchId, null] } };
  return [
    { path: 'staffProfileId', select: 'employeeCode employmentType joiningDate exitDate status branchId restaurantId userId',
      match: (row: BranchRecord) => ({ restaurantId, branchId, userId: row.userId }),
      ...(nestedUser ? { populate: { path: 'userId', select: 'name email role phone avatar status',
        match: localEmployee } } : {}) },
    { path: 'userId', select: nestedUser ? 'name email role' : 'name email phone avatar status role branchId restaurantId managerScope staffProfileId',
      match: localEmployee },
  ];
}

export async function actorReferences(restaurantId: Id, branchId: Id, paths: string[]) {
  const [restaurant, branches] = await Promise.all([
    Restaurant.findById(restaurantId).select('owner').lean(),
    Branch.find({ restaurantId }).distinct('_id'),
  ]);
  const match = { $or: [
    { _id: restaurant?.owner ?? null, role: 'admin' },
    { role: 'manager', restaurantId: { $in: [restaurantId, null] }, branchId },
    { role: 'manager', managerScope: 'restaurant', restaurantId: { $in: [restaurantId, null] },
      branchId: { $in: branches } },
  ] };
  return paths.map(path => ({ path, select: 'name email role', match }));
}
