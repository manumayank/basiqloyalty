import prisma from '@shared/dbConfig/database.js'
import {
    generateMobileOtp,
    storeOtp
} from "@shared/services/otp.service.js";
import { sendOtpSms } from "@shared/services/sms.service.js";
import { config } from "@shared/utils/env.js";
import logger from "@shared/utilities/logger.js";

export const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const user = await prisma.sfa_user.findFirst({
            where: { username, password },
        });

        if (!user) {
            return res.status(404).json({ message: 'Invalid username or password' });
        }
        const contact_01 = user.contact_01;
        if (!contact_01) {
            return res.status(400).json({ success: false, message: 'No mobile number registered for this user.' });
        }

        // Test mode - only allowed in development environment
        const testPhones = process.env.TEST_PHONES ? process.env.TEST_PHONES.split(',') : [];
        const testOtp = process.env.TEST_OTP;
        const isTestMode = process.env.NODE_ENV === 'development' && testPhones.length > 0;

        let otp;
        if (isTestMode && testPhones.includes(contact_01.replace(/^\+/, ''))) {
            if (!testOtp) {
                return res.status(500).json({
                    success: false,
                    message: 'Test OTP not configured',
                });
            }
            otp = testOtp;
            await storeOtp(contact_01, otp, "mobile");
        } else {
            otp = generateMobileOtp();
            await storeOtp(contact_01, otp, "mobile");
            try {
                if (config.sms.enabled) {
                    await sendOtpSms(contact_01, otp);
                } else {
                    logger.info({ contact: contact_01.replace(/\d(?=\d{4})/g, '*') }, "SMS disabled. OTP generated and stored");
                }
            } catch (smsError) {
                logger.error({ error: smsError.message, contact: contact_01.replace(/\d(?=\d{4})/g, '*') }, "Failed to send SMS, OTP stored in fallback");
            }
        }

        const maskedContact = contact_01.slice(0, -4).replace(/./g, '*') + contact_01.slice(-4);

        return res.status(200).json({ status: true, message: 'Successfully logged in!', conatct: contact_01, contact_01: maskedContact });
    } catch (error) {
        next(error);
    }
};
