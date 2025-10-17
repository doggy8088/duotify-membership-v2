import { cleanupExpiredCodes } from '../services/verificationService';
import logger from '../config/logger';

const CLEANUP_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

export const startCleanupJob = (): NodeJS.Timeout => {
  logger.info('Starting verification code cleanup job');

  const interval = setInterval(async () => {
    try {
      const deletedCount = await cleanupExpiredCodes();
      if (deletedCount > 0) {
        logger.info(`Cleanup job completed: ${deletedCount} expired codes deleted`);
      }
    } catch (error) {
      logger.error('Cleanup job failed', { error });
    }
  }, CLEANUP_INTERVAL_MS);

  return interval;
};

export const stopCleanupJob = (interval: NodeJS.Timeout): void => {
  clearInterval(interval);
  logger.info('Stopped verification code cleanup job');
};
