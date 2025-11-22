import {
    generateMobileOtp,
    storeOtp
} from "@shared/services/otp.service.js";
import { sendOtpSms } from "@shared/services/sms.service.js";
import { config } from "@shared/utils/env.js";
import logger from "@shared/utilities/logger.js";

    export const sendOTP = async (req, res, next) => {
        const { contact_01 } = req.body;

        if (!contact_01) {
            return res.status(400).json({
                success: false,
                message: "phone number are required.",
            });
        }

        try {
            // Test mode - only allowed in development environment
            const testPhones = process.env.TEST_PHONES ? process.env.TEST_PHONES.split(',') : [];
            const testOtp = process.env.TEST_OTP;
            const isTestMode = process.env.NODE_ENV === 'development' && testPhones.length > 0;

            if (isTestMode && testPhones.includes(contact_01.replace(/^\+/, ''))) {
                if (!testOtp) {
                    return res.status(500).json({
                        success: false,
                        message: 'Test OTP not configured',
                    });
                }
                await storeOtp(contact_01, testOtp, "mobile");
                return res.status(200).json({
                    success: true,
                    message: 'OTP sent successfully',
                });
            }

            const otp = generateMobileOtp();
            await storeOtp(contact_01, otp, "mobile");

            try {
                if (config.sms.enabled) {
                    await sendOtpSms(contact_01, otp);
                } else {
                    logger.info({ contact: contact_01.replace(/\d(?=\d{4})/g, '*') }, "SMS service disabled. OTP generated and stored");
                }
            } catch (smsError) {
                logger.error({ error: smsError.message, contact: contact_01.replace(/\d(?=\d{4})/g, '*') }, "SMS sending failed, OTP stored in fallback");
            }


            return res.status(200).json({
                success: true,
                message: "OTP sent successfully",
            });
        } catch (error) {
            logger.error({ error: error.message }, "Error in sendOTP");
            next(error);
        }
    };