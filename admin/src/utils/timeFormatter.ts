// export function formatMinutes(value?: number) {
//   if (!value || value <= 0) return '0 min';

//   const hours = Math.floor(value / 60);
//   const minutes = value % 60;

//   if (hours === 0) {
//     return `${minutes} min`;
//   }

//   if (minutes === 0) {
//     return `${hours} hr`;
//   }

//   return `${hours} hr ${minutes} min`;
// }


// export function formatShiftTime(attendance:any) {

//   const shift =
//     attendance?.shiftSnapshot ||
//     attendance?.shiftId;


//   if (!shift) {
//     return 'No shift';
//   }


//   const start =
//     shift.startTime ||
//     '-';


//   const end =
//     shift.endTime ||
//     '-';


//   return `${start} - ${end}`;
// }


export function formatMinutes(value?: number) {
  if (!value || value <= 0) return '0 min';

  const hours = Math.floor(value / 60);
  const minutes = value % 60;

  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} hr`;

  return `${hours} hr ${minutes} min`;
}

type ShiftLike = {
  name?: string;
  shiftName?: string;
  startTime?: string;
  endTime?: string;
  breakMinutes?: number;
  lateGraceMinutes?: number;
  overtimeAllowedAfterMinutes?: number;
  shift?: ShiftLike | null;
  shiftSnapshot?: ShiftLike | null;
  currentShift?: {
    shift?: ShiftLike | null;
  } | null;
};

function resolveShift(source?: any): ShiftLike | null {
  if (!source) return null;

  if (source.shiftSnapshot && typeof source.shiftSnapshot === 'object') {
    return source.shiftSnapshot;
  }

  if (source.currentShift?.shift && typeof source.currentShift.shift === 'object') {
    return source.currentShift.shift;
  }

  if (source.shiftId && typeof source.shiftId === 'object') {
    return source.shiftId;
  }

  if (
    typeof source === 'object' &&
    typeof source.startTime === 'string' &&
    typeof source.endTime === 'string'
  ) {
    return source;
  }

  return null;
}

export function formatShiftTime(source?: any) {
  const shift = resolveShift(source);

  if (!shift) return 'No shift';

  const start = shift.startTime?.trim() || '-';
  const end = shift.endTime?.trim() || '-';

  return `${start} - ${end}`;
}

export function getShiftDisplayName(source?: any) {
  const shift = resolveShift(source);
  if (!shift) return '—';
  return shift.shiftName || shift.name || 'Assigned shift';
}