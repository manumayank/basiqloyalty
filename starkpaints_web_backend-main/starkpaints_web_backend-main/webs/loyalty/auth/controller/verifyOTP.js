import { verifyOtp } from "@shared/services/otp.service.js";
import prisma from "@shared/dbConfig/database.js";
import jwt from 'jsonwebtoken';
import redisClient from '@shared/dbConfig/redis.js';
export const verifyOTP = async (req, res, next) => {
    const { contact_01, otp } = req.body;

    try {
        const user = await prisma.sfa_user.findUnique({ where: { contact_01, status: true } });

        if (!user) {
            return res.status(404).json({ status: false, message: "You are not allowed to Login In! " });
        }

        const isValid = await verifyOtp(contact_01, otp);
        if (!isValid) {
            return res.status(400).json({ status: false, message: "Invalid or expired OTP" });
        }

        const accessToken = jwt.sign(user, process.env.JWT_SECRET, {
            expiresIn: '24h',
            algorithm: 'HS256'
        });
        const refreshToken = jwt.sign(user, process.env.JWT_SECRET, {
            expiresIn: '7D',
            algorithm: 'HS256'
        });
        await redisClient.setEx(`user:${user.id}:accessToken`, 60 * 60 * 24, accessToken);
        await redisClient.setEx(`user:${user.id}:refreshToken`, 60 * 60 * 24 * 7, refreshToken);
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            sameSite: 'none',
            secure: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })

        const data = await prisma.assign_designation_module.findMany({
            where: {
                designation_id: Number(user.designation_id),
                del: false
            },
            include: {
                module_master: {
                    select: {
                        sequence: true,
                        module_name: true,
                        module_url: true,
                        module_icon_keyword: true,
                        sequence: true,
                        group: true
                    }
                }
            },
        });

        return res.status(200).json({ message: 'OTP VERIFIED!', accessToken, refreshToken, data });

    } catch (error) {
        next(error);
    }
};
