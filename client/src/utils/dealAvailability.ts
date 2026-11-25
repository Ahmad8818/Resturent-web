import type { IMenuItem } from '@/types/menu';

export const isDealCurrentlyAvailable = (deal: IMenuItem, now = Date.now()): boolean => {
  if (!deal.isDeal || !deal.isAvailable || (deal.maxAvailable !== undefined && deal.maxAvailable <= 0)) {
    return false;
  }

  const startDate = deal.dealMeta?.startDate ? new Date(deal.dealMeta.startDate).getTime() : undefined;
  const endDate = deal.dealMeta?.endDate ? new Date(deal.dealMeta.endDate).getTime() : undefined;

  return (startDate === undefined || (Number.isFinite(startDate) && startDate <= now))
    && (endDate === undefined || (Number.isFinite(endDate) && now < endDate));
};
