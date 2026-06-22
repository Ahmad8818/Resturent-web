import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useBranch } from '../../context/BranchContext';
import {
  attendanceService,
  AttendanceFilters,
  AttendanceListResponse,
  AttendanceRecord,
  CheckInInput,
  CheckOutInput,
  ManualAttendanceInput,
} from '../../services/attendanceService';
import toast from 'react-hot-toast';

const ATTENDANCE_KEY = 'attendance';

export const useAttendanceList = (filters?: AttendanceFilters) => {
  const { selectedBranchId } = useBranch();
  const branchReady = !!selectedBranchId && selectedBranchId !== 'all';

  return useQuery<AttendanceListResponse>({
    queryKey: [
      ATTENDANCE_KEY,
      selectedBranchId,
      filters?.date,
      filters?.staffProfileId,
      filters?.startDate,
      filters?.endDate,
      filters?.status,
      filters?.page,
      filters?.limit,
      filters?.sortBy,
      filters?.sortOrder,
    ],
    queryFn: () => attendanceService.getAll({ ...(filters || {}) }),
    enabled: branchReady,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useCheckIn = () => {
  const queryClient = useQueryClient();

  return useMutation<AttendanceRecord, unknown, CheckInInput>({
    mutationFn: (input) => attendanceService.checkIn(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ATTENDANCE_KEY] });
      toast.success('Checked in successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Check-in failed');
    },
  });
};

export const useCheckOut = () => {
  const queryClient = useQueryClient();

  return useMutation<AttendanceRecord, unknown, { id: string; input?: CheckOutInput }>({
    mutationFn: ({ id, input }) => attendanceService.checkOut(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ATTENDANCE_KEY] });
      toast.success('Checked out successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Check-out failed');
    },
  });
};

export const useManualAttendance = () => {
  const queryClient = useQueryClient();

  return useMutation<AttendanceRecord, unknown, ManualAttendanceInput>({
    mutationFn: (input) => attendanceService.manualEntry(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ATTENDANCE_KEY] });
      toast.success('Attendance recorded successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to record attendance');
    },
  });
};