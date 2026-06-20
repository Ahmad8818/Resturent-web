// import { Types } from 'mongoose';

// export interface ShiftTimingLike {
//   _id?: Types.ObjectId | string;
//   name?: string;
//   shiftType?: string;
//   startTime: string;
//   endTime: string;
//   breakMinutes?: number;
//   lateGraceMinutes?: number;
//   overtimeAllowedAfterMinutes?: number;
// }

// export interface AttendanceMetrics {
//   scheduledStart?: Date;
//   scheduledEnd?: Date;
//   lateMinutes: number;
//   overtimeMinutes: number;
//   grossWorkingMinutes: number;
//   breakMinutesApplied: number;
//   netWorkingMinutes: number;
//   workingHours: number;
// }

// type PkDateParts = {
//   year: number;
//   month: number;
//   day: number;
// };

// type PkDateTimeParts = PkDateParts & {
//   hour: number;
//   minute: number;
//   second: number;
// };

// const PK_TIME_ZONE = 'Asia/Karachi';
// const PK_UTC_OFFSET_HOURS = 5;

// function getPkDateTimeParts(date: Date): PkDateTimeParts {
//   const parts = new Intl.DateTimeFormat('en-CA', {
//     timeZone: PK_TIME_ZONE,
//     hour12: false,
//     year: 'numeric',
//     month: '2-digit',
//     day: '2-digit',
//     hour: '2-digit',
//     minute: '2-digit',
//     second: '2-digit',
//     hourCycle: 'h23',
//   }).formatToParts(date);

//   const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);

//   return {
//     year: get('year'),
//     month: get('month'),
//     day: get('day'),
//     hour: get('hour'),
//     minute: get('minute'),
//     second: get('second'),
//   };
// }

// function getPkDateParts(date: Date): PkDateParts {
//   const { year, month, day } = getPkDateTimeParts(date);
//   return { year, month, day };
// }

// function addPkDays(parts: PkDateParts, days: number): PkDateParts {
//   const utc = Date.UTC(parts.year, parts.month - 1, parts.day);
//   const shifted = new Date(utc);
//   shifted.setUTCDate(shifted.getUTCDate() + days);
//   return getPkDateParts(shifted);
// }

// function buildUtcDateFromPkDateAndTime(parts: PkDateParts, time: string): Date {
//   const [hour = 0, minute = 0] = time.split(':').map((v) => Number(v || 0));
//   return new Date(
//     Date.UTC(parts.year, parts.month - 1, parts.day, hour - PK_UTC_OFFSET_HOURS, minute, 0, 0),
//   );
// }

// function diffMinutes(later: Date, earlier: Date) {
//   return Math.floor((later.getTime() - earlier.getTime()) / 60000);
// }

// function toPositiveMinutes(value: number) {
//   return Math.max(0, Math.floor(value));
// }

// function normalizeShift(shift?: ShiftTimingLike | null) {
//   if (!shift) return null;
//   if (!shift.startTime || !shift.endTime) return null;
//   return shift;
// }

// export function calculateAttendanceMetrics(params: {
//   checkIn?: Date;
//   checkOut?: Date;
//   shift?: ShiftTimingLike | null;
// }): AttendanceMetrics {
//   const { checkIn, checkOut, shift } = params;

//   if (!checkIn) {
//     return {
//       lateMinutes: 0,
//       overtimeMinutes: 0,
//       grossWorkingMinutes: 0,
//       breakMinutesApplied: 0,
//       netWorkingMinutes: 0,
//       workingHours: 0,
//     };
//   }

//   const safeShift = normalizeShift(shift);

//   if (!safeShift) {
//     const grossWorkingMinutes = checkOut ? toPositiveMinutes(diffMinutes(checkOut, checkIn)) : 0;
//     const netWorkingMinutes = grossWorkingMinutes;

//     return {
//       lateMinutes: 0,
//       overtimeMinutes: 0,
//       grossWorkingMinutes,
//       breakMinutesApplied: 0,
//       netWorkingMinutes,
//       workingHours: Number((netWorkingMinutes / 60).toFixed(2)),
//     };
//   }

//   const checkInPkDate = getPkDateParts(checkIn);
//   const checkInPkTime = getPkDateTimeParts(checkIn);
//   const checkInMinutes = checkInPkTime.hour * 60 + checkInPkTime.minute;

//   const [startHour, startMinute] = safeShift.startTime.split(':').map((v) => Number(v || 0));
//   const [endHour, endMinute] = safeShift.endTime.split(':').map((v) => Number(v || 0));
//   const startMinutes = startHour * 60 + startMinute;
//   const endMinutes = endHour * 60 + endMinute;
//   const overnight = endMinutes <= startMinutes;

//   let scheduledStartLocal: PkDateParts = { ...checkInPkDate };
//   let scheduledEndLocal: PkDateParts = { ...checkInPkDate };

//   if (overnight) {
//     if (checkInMinutes <= endMinutes) {
//       scheduledStartLocal = addPkDays(checkInPkDate, -1);
//       scheduledEndLocal = { ...checkInPkDate };
//     } else {
//       scheduledStartLocal = { ...checkInPkDate };
//       scheduledEndLocal = addPkDays(checkInPkDate, 1);
//     }
//   }

//   const scheduledStart = buildUtcDateFromPkDateAndTime(scheduledStartLocal, safeShift.startTime);
//   const scheduledEnd = buildUtcDateFromPkDateAndTime(scheduledEndLocal, safeShift.endTime);

//   const lateGraceMinutes = Math.max(0, safeShift.lateGraceMinutes || 0);
//   const lateRawMinutes = toPositiveMinutes(diffMinutes(checkIn, scheduledStart));
//   const lateMinutes = Math.max(0, lateRawMinutes - lateGraceMinutes);

//   const grossWorkingMinutes = checkOut ? toPositiveMinutes(diffMinutes(checkOut, checkIn)) : 0;

//   const breakMinutes = Math.max(0, safeShift.breakMinutes || 0);
//   const breakMinutesApplied = checkOut && grossWorkingMinutes > breakMinutes ? breakMinutes : 0;

//   const netWorkingMinutes = Math.max(0, grossWorkingMinutes - breakMinutesApplied);

//   const overtimeAllowance = Math.max(0, safeShift.overtimeAllowedAfterMinutes || 0);
//   const overtimeRawMinutes = checkOut ? toPositiveMinutes(diffMinutes(checkOut, scheduledEnd)) : 0;
//   const overtimeMinutes = Math.max(0, overtimeRawMinutes - overtimeAllowance);

//   return {
//     scheduledStart,
//     scheduledEnd,
//     lateMinutes,
//     overtimeMinutes,
//     grossWorkingMinutes,
//     breakMinutesApplied,
//     netWorkingMinutes,
//     workingHours: Number((netWorkingMinutes / 60).toFixed(2)),
//   };
// }

// export function buildShiftSnapshot(shift?: ShiftTimingLike | null) {
//   if (!shift || !shift._id || !shift.startTime || !shift.endTime) return null;

//   return {
//     shiftId: shift._id instanceof Types.ObjectId ? shift._id : new Types.ObjectId(String(shift._id)),
//     shiftName: shift.name || '',
//     shiftType: shift.shiftType || '',
//     startTime: shift.startTime,
//     endTime: shift.endTime,
//     breakMinutes: Math.max(0, shift.breakMinutes || 0),
//     lateGraceMinutes: Math.max(0, shift.lateGraceMinutes || 0),
//     overtimeAllowedAfterMinutes: Math.max(0, shift.overtimeAllowedAfterMinutes || 0),
//   };
// }


import { Types } from 'mongoose';

export interface ShiftTimingLike {
  _id?: Types.ObjectId | string;
  name?: string;
  shiftType?: string;
  startTime: string;
  endTime: string;
  breakMinutes?: number;
  lateGraceMinutes?: number;
  overtimeAllowedAfterMinutes?: number;
}

export interface AttendanceMetrics {
  scheduledStart?: Date;
  scheduledEnd?: Date;
  lateMinutes: number;
  overtimeMinutes: number;
  grossWorkingMinutes: number;
  breakMinutesApplied: number;
  netWorkingMinutes: number;
  workingHours: number;
}

type PkDateParts = {
  year: number;
  month: number;
  day: number;
};

type PkDateTimeParts = PkDateParts & {
  hour: number;
  minute: number;
  second: number;
};

const PK_TIME_ZONE = 'Asia/Karachi';
const PK_UTC_OFFSET_HOURS = 5;

function getPkDateTimeParts(date: Date): PkDateTimeParts {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: PK_TIME_ZONE,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

function getPkDateParts(date: Date): PkDateParts {
  const { year, month, day } = getPkDateTimeParts(date);
  return { year, month, day };
}

function addPkDays(parts: PkDateParts, days: number): PkDateParts {
  const utc = Date.UTC(parts.year, parts.month - 1, parts.day);
  const shifted = new Date(utc);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return getPkDateParts(shifted);
}

function buildUtcDateFromPkDateAndTime(parts: PkDateParts, time: string): Date {
  const [hour = 0, minute = 0] = time.split(':').map((v) => Number(v || 0));
  return new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, hour - PK_UTC_OFFSET_HOURS, minute, 0, 0),
  );
}

export function getPkDayRange(date: Date) {
  const day = getPkDateParts(date);
  const start = buildUtcDateFromPkDateAndTime(day, '00:00');
  const end = new Date(buildUtcDateFromPkDateAndTime(addPkDays(day, 1), '00:00').getTime() - 1);
  return { start, end };
}

function diffMinutes(later: Date, earlier: Date) {
  return Math.floor((later.getTime() - earlier.getTime()) / 60000);
}

function toPositiveMinutes(value: number) {
  return Math.max(0, Math.floor(value));
}

function normalizeShift(shift?: ShiftTimingLike | null) {
  if (!shift) return null;
  if (!shift.startTime || !shift.endTime) return null;
  return shift;
}

export function calculateAttendanceMetrics(params: {
  checkIn?: Date;
  checkOut?: Date;
  shift?: ShiftTimingLike | null;
}): AttendanceMetrics {
  const { checkIn, checkOut, shift } = params;

  if (!checkIn) {
    return {
      lateMinutes: 0,
      overtimeMinutes: 0,
      grossWorkingMinutes: 0,
      breakMinutesApplied: 0,
      netWorkingMinutes: 0,
      workingHours: 0,
    };
  }

  const safeShift = normalizeShift(shift);

  if (!safeShift) {
    const grossWorkingMinutes = checkOut ? toPositiveMinutes(diffMinutes(checkOut, checkIn)) : 0;
    const netWorkingMinutes = grossWorkingMinutes;

    return {
      lateMinutes: 0,
      overtimeMinutes: 0,
      grossWorkingMinutes,
      breakMinutesApplied: 0,
      netWorkingMinutes,
      workingHours: Number((netWorkingMinutes / 60).toFixed(2)),
    };
  }

  const checkInPkDate = getPkDateParts(checkIn);
  const checkInPkTime = getPkDateTimeParts(checkIn);
  const checkInMinutes = checkInPkTime.hour * 60 + checkInPkTime.minute;

  const [startHour, startMinute] = safeShift.startTime.split(':').map((v) => Number(v || 0));
  const [endHour, endMinute] = safeShift.endTime.split(':').map((v) => Number(v || 0));
  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;
  const overnight = endMinutes <= startMinutes;

  let scheduledStartLocal: PkDateParts = { ...checkInPkDate };
  let scheduledEndLocal: PkDateParts = { ...checkInPkDate };

  if (overnight) {
    if (checkInMinutes <= endMinutes) {
      scheduledStartLocal = addPkDays(checkInPkDate, -1);
      scheduledEndLocal = { ...checkInPkDate };
    } else {
      scheduledStartLocal = { ...checkInPkDate };
      scheduledEndLocal = addPkDays(checkInPkDate, 1);
    }
  }

  const scheduledStart = buildUtcDateFromPkDateAndTime(scheduledStartLocal, safeShift.startTime);
  const scheduledEnd = buildUtcDateFromPkDateAndTime(scheduledEndLocal, safeShift.endTime);

  const lateGraceMinutes = Math.max(0, safeShift.lateGraceMinutes || 0);
  const lateRawMinutes = toPositiveMinutes(diffMinutes(checkIn, scheduledStart));
  const lateMinutes = Math.max(0, lateRawMinutes - lateGraceMinutes);

  const grossWorkingMinutes = checkOut ? toPositiveMinutes(diffMinutes(checkOut, checkIn)) : 0;

  const breakMinutes = Math.max(0, safeShift.breakMinutes || 0);
  const breakMinutesApplied = checkOut && grossWorkingMinutes > breakMinutes ? breakMinutes : 0;

  const netWorkingMinutes = Math.max(0, grossWorkingMinutes - breakMinutesApplied);

  const overtimeAllowance = Math.max(0, safeShift.overtimeAllowedAfterMinutes || 0);
  const overtimeRawMinutes = checkOut ? toPositiveMinutes(diffMinutes(checkOut, scheduledEnd)) : 0;
  const overtimeMinutes = Math.max(0, overtimeRawMinutes - overtimeAllowance);

  return {
    scheduledStart,
    scheduledEnd,
    lateMinutes,
    overtimeMinutes,
    grossWorkingMinutes,
    breakMinutesApplied,
    netWorkingMinutes,
    workingHours: Number((netWorkingMinutes / 60).toFixed(2)),
  };
}

export function buildShiftSnapshot(shift?: ShiftTimingLike | null) {
  if (!shift || !shift._id || !shift.startTime || !shift.endTime) return null;

  return {
    shiftId: shift._id instanceof Types.ObjectId ? shift._id : new Types.ObjectId(String(shift._id)),
    shiftName: shift.name || '',
    shiftType: shift.shiftType || '',
    startTime: shift.startTime,
    endTime: shift.endTime,
    breakMinutes: Math.max(0, shift.breakMinutes || 0),
    lateGraceMinutes: Math.max(0, shift.lateGraceMinutes || 0),
    overtimeAllowedAfterMinutes: Math.max(0, shift.overtimeAllowedAfterMinutes || 0),
  };
}