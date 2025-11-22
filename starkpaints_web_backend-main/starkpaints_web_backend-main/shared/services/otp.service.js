import redisClient from "../dbConfig/redis.js";

import crypto from "crypto";
import logger from "../utilities/logger.js";

export function generateMobileOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export async function storeOtp(identifier, otp, channel = 'mobile', type = 'login') {
  if (!identifier) throw new Error("Identifier is required for storing OTP");

  const key = `${type}:${channel}:${identifier}`;
  const value = JSON.stringify({
    otp,
    expiresAt: Date.now() + 5 * 60 * 1000, 
  });

  try {
    await redisClient.setEx(key, 300, value); // 5 minutes = 300 seconds
    logger.debug('OTP stored successfully');
  } catch (err) {
    logger.error({ error: err.message }, 'Failed to store OTP in Redis');
  }
}

// Verify OTP
export async function verifyOtp(identifier, inputOtp, channel = 'mobile', type = 'login') {
  if (!identifier) throw new Error("Identifier is required for verifying OTP");

  const key = `${type}:${channel}:${identifier}`;

  try {
    const recordStr = await redisClient.get(key);
    if (!recordStr) return false;

    let record;
    try {
      record = JSON.parse(recordStr);
    } catch (parseErr) {
      logger.error({ error: parseErr.message }, 'Invalid JSON in Redis OTP record');
      return false;
    }

    const isValid = record.otp === inputOtp && Date.now() <= record.expiresAt;
    if (isValid) {
      await redisClient.del(key); // Invalidate OTP after success
    }

    return isValid;
  } catch (error) {
    logger.error({ error: error.message }, 'OTP verification error');
    return false;
  }
}
