// import { IUser } from '../models/User';

// declare global {
//     namespace Express {
//         interface Request {
//             user?: IUser & { _id: import('mongoose').Types.ObjectId };
//             branchId?: string;
//         }
//     }
// }


// export { };


import { IUser } from '../models/User';
import { Types } from 'mongoose';

declare global {
  namespace Express {
    interface Request {
      user?: IUser & { _id: Types.ObjectId };
      branchId?: string;

      scope?: {
        userId: any;
        restaurantId: any;
        branchId?: any;
        role: string;
        permissions: string[];
      };
    }
  }
}

export {};
