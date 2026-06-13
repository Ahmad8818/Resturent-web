import { InventoryService } from './inventory.service';

let expiryCronStarted = false;
let expiryInterval: NodeJS.Timeout | null = null;
let initialTimeout: NodeJS.Timeout | null = null;

const ONE_DAY = 24 * 60 * 60 * 1000;

const runExpiryJob = async () => {
  try {
    const result = await InventoryService.markExpiredBatches();
    console.log(
      `[ExpiryCron] Completed. Expired items: ${result.expiredItems}, expired batches: ${result.expiredBatches}`,
    );
  } catch (error) {
    console.error('[ExpiryCron] Failed to process expired batches:', error);
  }
};

const getDelayUntilNextRun = () => {
  const now = new Date();
  const nextRun = new Date(now);
  nextRun.setHours(1, 0, 0, 0); // 1:00 AM server time daily

  if (nextRun.getTime() <= now.getTime()) {
    nextRun.setDate(nextRun.getDate() + 1);
  }

  return nextRun.getTime() - now.getTime();
};

export const startExpiryCron = () => {
  if (expiryCronStarted) return;
  if (process.env.ENABLE_INVENTORY_EXPIRY_CRON === 'false') {
    console.log('[ExpiryCron] Disabled via ENABLE_INVENTORY_EXPIRY_CRON=false');
    return;
  }

  expiryCronStarted = true;

  const startLoop = () => {
    void runExpiryJob();
    expiryInterval = setInterval(() => {
      void runExpiryJob();
    }, ONE_DAY);
  };

  initialTimeout = setTimeout(startLoop, getDelayUntilNextRun());

  console.log('[ExpiryCron] Scheduled inventory expiry job (daily at 1:00 AM).');
};

export const stopExpiryCron = () => {
  if (initialTimeout) {
    clearTimeout(initialTimeout);
    initialTimeout = null;
  }
  if (expiryInterval) {
    clearInterval(expiryInterval);
    expiryInterval = null;
  }
  expiryCronStarted = false;
};
