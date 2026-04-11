// Re-export from the shared booking types since admin uses same backend types
import { BookingStatus, TableType, ITable, ITableBooking } from './index';
import { IBranch, BranchesResponse } from './branch';

export type { BookingStatus, TableType, IBranch, ITable, ITableBooking, BranchesResponse as BookingsResponse };
