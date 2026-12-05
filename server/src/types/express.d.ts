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
import type { AuthorizationScope } from '../utils/authorizationScope';
import type { TokenPayload } from '../utils/generateToken';

declare global {
  namespace Express {
    interface Request {
      user?: IUser & { _id: Types.ObjectId };
      branchId?: string;
      scope?: AuthorizationScope;
      tokenPayload?: TokenPayload;
    }
  }
}

export {};
