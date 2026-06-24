import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCheck,
  Clock3,
  Loader2,
  Search,
  Square,
  Save,
  UserCheck,
  Users2,
  MapPin,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { GlassCard } from '../ui/Cards';
import { useBranch } from '../../context/BranchContext';
import { useAttendanceList, useCheckIn } from '../../hooks/attendance';
import { useStaffList } from '../../hooks/staff';
import toast from 'react-hot-toast';
import { StaffMember } from '../../services/staffService';
import { getShiftDisplayName, formatShiftTime } from '../../utils/timeFormatter';

function getPkDateString(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
  }).format(date);
}

function addDaysToDateString(dateStr: string, days: number) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function toUtcMidnightIso(dateStr: string) {
  return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
}

function resolveUserId(staff: StaffMember): string {
  if (staff?.userId && typeof staff.userId === 'object') {
    return staff.userId._id;
  }
  if (typeof staff?.userId === 'string') {
    return staff.userId;
  }
  return '';
}

function resolveShiftInfo(staff: any, record: any) {
  const attendanceShift =
    record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
      ? record.shiftSnapshot
      : record?.shiftId && typeof record.shiftId === 'object'
        ? record.shiftId
        : null;

  const staffShift =
    staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
      ? staff.currentShift.shift
      : null;

  return attendanceShift || staffShift || null;
}

function resolveBranchLabel(branchId: any, selectedBranchName: string) {
  if (!branchId) return selectedBranchName || 'Selected branch';
  if (typeof branchId === 'string') return selectedBranchName || branchId;
  return branchId?.name || branchId?._id || selectedBranchName || 'Selected branch';
}

export const AttendanceSheetView = ({ onBack }: { onBack: () => void }) => {
  const branchCtx = useBranch() as any;
  const selectedBranchId = branchCtx.selectedBranchId as string | undefined;
  const selectedBranchName = branchCtx.selectedBranchName as string | undefined;
  const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

  const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState<Record<string, boolean>>({});

  const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
    date: selectedDate,
  });

  const { data: staffData, isLoading: staffLoading } = useStaffList(
    { limit: 100 },
    branchLocked ? selectedBranchId : undefined,
  );

  const staffMembers = staffData?.staff || [];
  const attendanceRecords = attendanceData?.attendance || [];

  const checkInMutation = useCheckIn();

  const recordByStaffId = useMemo(() => {
    const map = new Map<string, any>();

    for (const record of attendanceRecords) {
      const staffObj =
        record?.staffProfileId && typeof record.staffProfileId === 'object'
          ? record.staffProfileId
          : null;

      const id =
        staffObj?._id ||
        (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

      if (id) map.set(id, record);
    }

    return map;
  }, [attendanceRecords]);

  const sheetRows = useMemo(() => {
    const query = searchTerm.toLowerCase();

    return staffMembers
      .map((staff) => {
        const record = recordByStaffId.get(staff._id) || null;
        const shift = resolveShiftInfo(staff, record);
        const userObj =
          staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

        const displayName = staff?.name || userObj?.name || 'Unknown';
        const role = staff?.role || userObj?.role || 'other';

        return {
          staff,
          record,
          shift,
          displayName,
          role,
          hasShift: !!shift?.startTime && !!shift?.endTime,
          hasCheckIn: !!record?.checkIn,
          hasCheckOut: !!record?.checkOut,
        };
      })
      .filter(({ displayName, role }) => {
        return (
          displayName.toLowerCase().includes(query) || role.toLowerCase().includes(query)
        );
      });
  }, [recordByStaffId, searchTerm, staffMembers]);

  useEffect(() => {
    const next: Record<string, boolean> = {};
    for (const row of sheetRows) {
      next[row.staff._id] = !!row.record?.checkIn;
    }
    setSelectedRows(next);
  }, [sheetRows]);

  const totalPresent = sheetRows.filter((row) => selectedRows[row.staff._id]).length;
  const totalAbsent = sheetRows.length - totalPresent;
  const totalWithShift = sheetRows.filter((row) => row.hasShift).length;
  const totalAlreadyMarked = sheetRows.filter((row) => row.hasCheckIn).length;

  const toggleRow = (staffId: string) => {
    setSelectedRows((prev) => ({
      ...prev,
      [staffId]: !prev[staffId],
    }));
  };

  const selectAllPresent = () => {
    const next: Record<string, boolean> = {};
    for (const row of sheetRows) {
      next[row.staff._id] = row.hasShift;
    }
    setSelectedRows(next);
  };

  const clearAll = () => {
    const next: Record<string, boolean> = {};
    for (const row of sheetRows) {
      next[row.staff._id] = false;
    }
    setSelectedRows(next);
  };

  const handleTakeAttendance = async () => {
    if (!branchLocked) {
      toast.error('Select one branch first');
      return;
    }

    const targets = sheetRows.filter(
      (row) => selectedRows[row.staff._id] && row.hasShift && !row.hasCheckIn,
    );

    if (targets.length === 0) {
      toast('No new present records selected');
      return;
    }

    try {
      for (const row of targets) {
        const userId = resolveUserId(row.staff);

        if (!userId) {
          toast.error(`Missing user link for ${row.displayName}`);
          continue;
        }

        await checkInMutation.mutateAsync({
          staffProfileId: row.staff._id,
          userId,
          date: toUtcMidnightIso(selectedDate),
          checkIn: new Date().toISOString(),
          status: 'present',
        });
      }

      toast.success(`Attendance saved for ${targets.length} staff member(s)`);
      refetch();
    } catch {
      // hook handles error toast
    }
  };

  const todayLabel = new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${selectedDate}T00:00:00.000Z`));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight">
                Attendance Sheet
              </h1>
              {/* <p className="text-gray-400 font-medium mt-1">
                Table-style attendance with quick present ticking and fast saving.
              </p> */}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => refetch()}
            className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
          >
            <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            onClick={selectAllPresent}
            className="flex items-center px-5 py-3 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/15 text-emerald-300 rounded-2xl transition-all font-bold text-sm"
          >
            <CheckCheck className="w-5 h-5 mr-2" />
            Mark All Present
          </button>

          <button
            onClick={clearAll}
            className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
          >
            <Square className="w-5 h-5 mr-2" />
            Clear
          </button>

          <button
            onClick={handleTakeAttendance}
            disabled={checkInMutation.isPending}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
          >
            {checkInMutation.isPending ? (
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <Save className="w-5 h-5 mr-2" />
            )}
            Save Attendance
          </button>
        </div>
      </div>

      {!branchLocked && (
        <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
          Select one branch first. This sheet is branch-wise and cannot be mixed across branches.
        </GlassCard>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
              <p className="text-lg font-black text-white mt-1">
                {selectedBranchName || 'Selected branch'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/10">
              <MapPin className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
              <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10">
              <Calendar className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Present / Absent
              </p>
              <p className="text-lg font-black text-white mt-1">
                {totalPresent} / {totalAbsent}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10">
              <UserCheck className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Shift Ready / Marked
              </p>
              <p className="text-lg font-black text-white mt-1">
                {totalWithShift} / {totalAlreadyMarked}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10">
              <Clock3 className="w-6 h-6 text-amber-400" />
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-0 overflow-hidden border border-white/10">
        <div className="p-4 border-b border-white/10 flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <div>
            <h2 className="text-lg font-black text-white">Attendance Table</h2>
            <p className="text-sm text-gray-400">
              Tick the staff who are present, leave others unticked.
            </p>
          </div>

          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search by name or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
            />
          </div>
        </div>

        {isLoading || staffLoading ? (
          <div className="p-6 space-y-3">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-16 rounded-2xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : sheetRows.length === 0 ? (
          <div className="py-16 text-center">
            <Users2 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-semibold">No staff found</p>
            <p className="text-gray-600 text-sm mt-1">
              {branchLocked ? 'No staff in this branch or no matching search.' : 'Select a branch first.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-white/5">
                <tr className="text-left text-xs uppercase tracking-widest text-gray-400">
                  <th className="px-4 py-4 w-16">Tick</th>
                  <th className="px-4 py-4 min-w-[220px]">Name</th>
                  <th className="px-4 py-4 min-w-[140px]">Role</th>
                  <th className="px-4 py-4 min-w-[180px]">Shift</th>
                  <th className="px-4 py-4 min-w-[160px]">Status</th>
                  <th className="px-4 py-4 min-w-[180px]">Action</th>
                </tr>
              </thead>

              <tbody>
                {sheetRows.map((row, index) => {
                  const checked = !!selectedRows[row.staff._id];
                  const alreadyMarked = row.hasCheckIn;

                  return (
                    <tr
                      key={row.staff._id}
                      className={`border-t border-white/8 ${
                        index % 2 === 0 ? 'bg-white/[0.02]' : 'bg-transparent'
                      }`}
                    >
                      <td className="px-4 py-4 align-top">
                        <button
                          type="button"
                          onClick={() => toggleRow(row.staff._id)}
                          className="mt-1"
                          disabled={!row.hasShift}
                        >
                          {checked ? (
                            <div className="w-6 h-6 rounded-md bg-emerald-500 flex items-center justify-center">
                              <Check className="w-4 h-4 text-white" />
                            </div>
                          ) : (
                            <div
                              className={`w-6 h-6 rounded-md border flex items-center justify-center ${
                                row.hasShift
                                  ? 'border-white/25 bg-white/5'
                                  : 'border-rose-500/30 bg-rose-500/10'
                              }`}
                            >
                              {!row.hasShift && <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />}
                            </div>
                          )}
                        </button>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <div className="font-bold text-white">{row.displayName}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {resolveBranchLabel(row.record?.branchId || row.staff?.branchId, selectedBranchName || '')}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-white/5 text-gray-300 border border-white/10">
                          {row.role}
                        </span>
                      </td>

                      <td className="px-4 py-4 align-top">
                        {row.hasShift ? (
                          <div className="text-sm text-gray-300">
                            <div className="font-semibold">{getShiftDisplayName(row.shift)}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              {formatShiftTime(row.shift)}
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm text-rose-300 font-semibold">
                            No shift assigned
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4 align-top">
                        {alreadyMarked ? (
                          <span className="inline-flex px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Present already
                          </span>
                        ) : checked ? (
                          <span className="inline-flex px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                            Selected present
                          </span>
                        ) : (
                          <span className="inline-flex px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/10">
                            Not marked
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4 align-top">
                        {!row.hasShift ? (
                          <div className="text-xs font-bold text-rose-300">
                            Shift required before attendance
                          </div>
                        ) : alreadyMarked ? (
                          <div className="text-xs font-bold text-gray-500">Already saved</div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleRow(row.staff._id)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm font-bold"
                          >
                            {checked ? <Check className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                            {checked ? 'Selected' : 'Tick Present'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {checkInMutation.isPending && (
        <div className="fixed bottom-6 right-6 z-50">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/80 border border-white/10 text-white shadow-2xl backdrop-blur">
            <Loader2 className="w-5 h-5 animate-spin" />
            Saving attendance...
          </div>
        </div>
      )}
    </div>
  );
};