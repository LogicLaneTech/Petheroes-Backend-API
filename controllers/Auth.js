
const {
    Users
} = require('../models/Associations');
const { Op, where, fn, col, literal } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const path = require('path')
const date = require('date-and-time');
const moment = require('moment-timezone');
const crypto = require('crypto');
const { uuid } = require('uuid')
const QRCode = require('qrcode');
const mysql = require('mysql2');

require('dotenv').config()
const sendEmail = async (email, first, otp) => {
    const payload = {
        subject: 'Verify your account!',
        email: email,
        name: first,
        mail: `<!DOCTYPE html>
            <html lang="en" dir="ltr" xmlns:v="urn:schemas-microsoft-com:vml">
            <head>
              <meta charset="utf-8">
              <meta name="x-apple-disable-message-reformatting">
              <meta name="viewport" content="width=device-width, initial-scale=1">
              <meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
              <title>Deposit info!</title>
              <style>
                .hover-bg-brand-600:hover {
                  background-color: #0047C3 !important;
                }
                .hover-text-brand-700:hover {
                  color: #003CA5 !important;
                }
                .hover-text-decoration-underline:hover {
                  text-decoration: underline !important;
                }
                @media (max-width: 640px) {
                  .sm-mt-4 {
                    margin-top: 16px !important;
                  }
                  .sm-block {
                    display: block !important;
                  }
                  .sm-w-full {
                    width: 100% !important;
                  }
                  .sm-px-4 {
                    padding-left: 16px !important;
                    padding-right: 16px !important;
                  }
                  .sm-py-6 {
                    padding-top: 24px !important;
                    padding-bottom: 24px !important;
                  }
                }
              </style>
            </head>
            <body style="margin: 0; width: 100%; background-color: #fff; padding: 0; -webkit-font-smoothing: antialiased; word-break: break-word">
              <div style="display: none">Verify your account!</div>
              <div role="article" aria-roledescription="email" aria-label="Please confirm your email address" lang="en">
                <table style="width: 100%; font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif" cellpadding="0" cellspacing="0" role="none">
                  <tr>
                    <td align="center" style="background-color: #fff;">
                      <table class="sm-w-full" style="width: 768px;margin:0 auto" cellpadding="0" cellspacing="0" role="none">
                        <tr>
                          <td class="sm-px-4 sm-py-6" style="background-color: #fff; padding: 48px 40px; text-align: center">
                            <div style="margin-bottom: 24px">
                              <a href="https://petheroesinc.com" style="text-decoration: none; color: #0047C3">
                                <p>PetHeroes Inc</p>
                              </a>
                            </div>
                            <p style="margin: 0; font-size: 21px; line-height: 28px; color: #4A5566">
                              Hi <b>${first}</b>,
                            </p>
                            <br>
                            <p style="margin: 0; font-size: 21px; line-height: 28px; color: #4A5566">
                            Your OTP for verification is <b>${otp}</b>!
                            </p>
                            <br>
                            <br>
                            <p style="margin: 0; font-size: 21px; line-height: 28px; color: #4A5566;">
                            Thank you for choosing PetHeroes Inc!
                            </p>
                            <div role="separator" style="line-height: 16px">&zwj;</div> 
                            <div style="text-align: center;">
                              <div role="separator"
                                style="background-color: #E1E1EA; height: 1px; line-height: 1px; margin: 64px 0 16px">&zwj;</div>
                              <p style="margin: 0 0 16px; font-size: 12px; line-height: 16px; color: #8492A6">
                                This email was sent to you as a registered member of
                                <a href="https://petheroesinc.com" class="hover-text-brand-700 hover-text-decoration-underline"
                                  style="text-decoration: none; color: #0047C3; display: inline-block;">Pet Heroes Inc</a>. <span
                                  class="sm-block sm-mt-4">
                                  Use of the service and website is subject to our
                                  <a href="https://petheroesinc.com/tnc.php" class="hover-text-brand-700 hover-text-decoration-underline"
                                    style="text-decoration: none; color: #0047C3; display: inline-block;">Terms of Use</a>
                                  and
                                  <a href="https://petheroesinc.com/privacy-policy.php" class="hover-text-brand-700 hover-text-decoration-underline"
                                    style="text-decoration: none; color: #0047C3; display: inline-block;">Privacy Statement</a>.
                                </span>
                              </p>
                              <p style="margin: 0; font-size: 12px; line-height: 16px; color: #8492A6;">&copy; 2025 Pet Heroes Inc. All
                                rights reserved.</p>
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </div>
            </body>
            </html>`
    };

    try {
        const response = await axios.post('https://swback.logiclane.tech/api/email', payload, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer 4d0f394ec46be1c61d203a4df09da3277aa8c520d922533bf332c7db2c261f61'
            }
        });
        console.log(response.data);
    } catch (error) {
        console.error('Error sending email:', error.response ? error.response.data : error.message);
    }
};
const sendSMS = async (phone, otp) => {
    const url = 'https://swback.logiclane.tech/api/sms';
    const payload = {
        phone: phone,
        message: 'Your Pet Heroes verification code is: ' + otp
    };

    try {
        const response = await axios.post(url, payload, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer 4d0f394ec46be1c61d203a4df09da3277aa8c520d922533bf332c7db2c261f61'
            }
        });
        console.log('SMS sent successfully:', response.data);
    } catch (error) {
        console.error('Error sending SMS:', error.response ? error.response.data : error.message);
    }
};
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            res.json({ status: 'error', message: 'Email / Password is required' })
        }

        if (!password || password.length < 4) {
            return res.status(200).json({ status: 'error', message: 'Password must be at least 4 characters long!' });
        }

        const user = await Users.findOne({ where: { email } });
        const passwordMatch = await bcrypt.compare(password, user?.password);

        if (!passwordMatch) {
            return res.status(200).json({ status: 'error', message: 'Incorrect Password!' });
        }
        const jwtData = {
            id: user.id,
            first: user.firstName,
            last: user.lastName,
            email: user.email,
            phone: user.phone,
        };
        const token = jwt.sign(jwtData, process.env.JWT_SECRET, { algorithm: 'HS256' });
        const userData = user.get({ plain: true });
        delete userData.password;
        delete userData.otp;
        responseData = {
            status: 'success',
            userid: user.id,
            token,
            data: userData,
        };
        return res.json(responseData);

    } catch (e) {
        console.log("error", e.message)
    }
}
exports.getUser = async (req, res) => {
    try {

        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader) return res.status(401).send('Authorization header is missing');

        const token = authHeader.split(' ')[1];
        if (!token) return res.status(401).send('Token is missing');


        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id;


        const user = await Users.findOne({
            where: { id: userId },
            attributes: { exclude: ['created_at', 'updated_at', 'password', 'otp'] }
        });
        if (!user) return res.status(404).send('User not found');

        res.status(200).json(user);
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token is invalid or has expired' });
        }
        console.error(error);
        res.status(500).send('Internal server error');
    }
}


const JWT_SECRET = process.env.JWT_SECRET || 'replace_this_with_real_secret';

function base64UrlDecode(input) {
    try {
        let base64 = input.replace(/-/g, "+").replace(/_/g, "/");
        const pad = base64.length % 4;
        if (pad) base64 += "=".repeat(4 - pad);
        return atob(base64);
    } catch (err) {
        console.error("base64UrlDecode failed", err);
        return null;
    }
}

function decodeJwt(token) {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    try {
        const payloadJson = base64UrlDecode(parts[1]);
        if (!payloadJson) return null;
        return JSON.parse(payloadJson);
    } catch (err) {
        console.error("Failed to decode JWT:", err);
        return null;
    }
}

exports.signup = async (req, res) => {
    try {
        const { firstName, lastName, phone, email, password, type } = req.body;
        // const { phoneNumber } = req.body;

        if (!firstName || !lastName || !phone || !email || !password || !type) {
            // if (!phone ||) {

            return res.json({ status: 'error', message: 'Firstname / Lastname / Phone number / Email / Password / Type is required!' });
        }
        // if (!phoneNumber) {
        //     return res.json({ status: 'error', message: ' Phone number is required!' });
        // }
        const existingPhone = await Users.findOne({ where: { phone: phone } });
        if (existingPhone) {
            return res.json({ status: 'error', message: 'Phone no already exists!', user: existingPhone });
        }
        const existingEmail = await Users.findOne({ where: { email: email } });
        if (existingEmail) {
            return res.json({ status: 'error', message: 'Email already exists!', user: existingEmail });
        }
        const otp = Math.floor(100000 + Math.random() * 900000);
        const hashedPassword = await bcrypt.hash(password, 10);

        const createUser = await Users.create({
            firstName: firstName,
            lastName: lastName,
            email: email,
            type: type,
            phone: phone,
            otp: otp,
            password: hashedPassword
        });
        if (createUser) {
            // await sendSMS("1" + phone, otp);
            await sendEmail(email, firstName, otp)
            res.json({ status: 'success', message: 'User created' });
        } else {
            return res.json({ status: 'error', message: 'Unable to create user' });
        }
    } catch (error) {
        return res.json({ status: 'error', message: error?.message })
    }
}
exports.resendSignupOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {

            return res.json({ status: 'error', message: 'Email is required!' });
        }
        const existingEmail = await Users.findOne({ where: { email: email } });
        if (!existingEmail) {
            return res.json({ status: 'error', message: 'Phone no does not exists!' });
        }
        // await sendSMS("1" + phoneNumber, existingPhone?.otp);
        await sendEmail(email, existingEmail?.firstName, existingEmail?.otp)

        res.json({ status: 'success', message: 'OTP resent' });
    } catch (error) {
        return res.json({ status: 'error', message: error?.message })

    }
}
exports.verifySignupOTP = async (req, res) => {
    try {
        console.log('🟢 verifySignupOTP() called with body:', req.body);

        const { email, otp } = req.body;
        if (!email || !otp) {
            console.log('❌ Missing Email or OTP');
            return res.json({ status: 'error', message: 'Email / OTP is required' });
        }

        const user = await Users.findOne({ where: { email: email } });

        if (!user) {
            return res.json({ status: 'error', message: 'User not found!' });
        }

        // 🔹 Verify OTP
        if (user.otp.toString() !== otp.toString()) {
            console.log(`❌ Incorrect OTP: expected ${user.otp}, got ${otp}`);
            return res.json({ status: 'error', message: 'Incorrect OTP!' });
        }

        // const token = crypto.randomBytes(16).toString('hex');
        // console.log('🔑 Generated verification token:', token);

        // Call VerifyMobi to create verification entry
        // const verify = await axios.post('https://verifymobi.com/create_verification', { token });

        // console.log('📥 VerifyMobi response:', verify.data);

        // if (verify?.data?.status === 'success') {
        //     const payload = { phone: user.phone, token };
        //     const encoded = Buffer.from(JSON.stringify(payload)).toString('base64');
        //     const verify_url = `https://verifymobi.com?data=${encoded}`;
        //     const qrDataUrl = await QRCode.toDataURL(verify_url);

        //     // Update user record with verification token
        //     user.verifymobi_token = token;
        //     user.verifymobi_url = verify_url;
        //     user.otp = '';
        //     await user.save();

        //     console.log('🚀 Verification initiated via VerifyMobi');
        //     return res.json({
        //         status: 'success',
        //         message: 'Verification pending — please complete identity verification',
        //         redirect_url: '/verifyLoginQR',
        //         data: {
        //             qr_data: qrDataUrl,
        //             verify_url,
        //             verifymobi_token: token
        //         }
        //     });
        // }

        // ❌ If VerifyMobi call failed
        await user.update({ verified: '1', otp: '' })
        return res.json({
            status: 'success',
            message: 'Verification successful'
        });
    } catch (error) {
        console.error('💥 verifySignupOTP error:', error);
        return res.status(500).json({
            status: 'error',
            message: 'Internal server error',
            error: error.message
        });
    }
};

exports.generateIdenfyToken = async (req, res) => {
    try {
        const { phone, firstName, lastName } = req.body;

        if (!phone || !firstName || !lastName) {
            return res.status(400).json({ status: 'error', message: 'Missing required fields' });
        }

        const user = await KioskUser.findOne({ where: { phone } });
        if (!user) {
            return res.status(404).json({ status: 'error', message: 'User not found' });
        }

        const iToken = {
            clientId: user.id,
            firstName,
            lastName,
            country: 'US',
            successUrl: `https://verifymobi.com/verifySuccess`,
            errorUrl: `https://verifymobi.com/verifyError`,
            unverifiedUrl: `https://verifymobi.com/unverified`,

        };

        const response = await axios.post(
            "https://ivs.idenfy.com/api/v2/token",
            iToken,
            {
                auth: {
                    username: "zRf88d0uCAk",
                    password: "2IK73MlssycZlXhkKb10"
                }
            }
        );

        if (!response?.data?.authToken) {
            throw new Error('Failed to get iDenfy token');
        }

        const redirect_url = `https://ivs.idenfy.com/api/v2/redirect?authToken=${response.data.authToken}`;
        const payload = {
            authToken: response.data.authToken,
            scanRef: response.data.scanRef
        };
        const encoded_url = btoa(JSON.stringify(payload));
        const verify_url = `https://verifymobi.com?data=${encoded_url}`;
        const qrDataUrl = await QRCode.toDataURL(verify_url);

        user.firstName = firstName;
        user.lastName = lastName;
        user.idenfy_authToken = response.data.authToken;
        user.idenfy_scanRef = response.data.scanRef;
        user.idenfy_url = redirect_url;
        await user.save();

        res.json({
            status: 'success',
            message: 'iDenfy token created successfully',
            data: { verify_url, qr_data: qrDataUrl, scanRef: response?.data?.scanRef, authToken: response?.data?.authToken }
        });
    } catch (error) {
        console.error('💥 generateIdenfyToken error:', error);
        res.status(500).json({ status: 'error', message: error.message });
    }
};
exports.retryVerify = async (req, res) => {
    try {
        console.log('🟡 retryVerify() called with body:', req.body);

        // 1️⃣ Generate random verification token
        const token = crypto.randomBytes(16).toString('hex');
        console.log('🔑 Generated verification token:', token);

        // 2️⃣ Call verifymobi.com/create_verification with this token
        const verify = await axios.post('https://verifymobi.com/create_verification', {
            token: token
        });

        console.log('📥 Response from verifymobi.com/create_verification:', verify.data);

        if (!verify?.data || verify.data.status !== 'success') {
            return res.status(400).json({
                status: 'error',
                message: verify?.data?.message || 'Failed to create verification session'
            });
        }

        // 3️⃣ Prepare verify URL and QR code
        const payload = { token };
        const encoded = Buffer.from(JSON.stringify(payload)).toString('base64');
        const verify_url = `https://verifymobi.com?data=${encoded}`;
        const qrDataUrl = await QRCode.toDataURL(verify_url);

        // 4️⃣ Return result
        return res.json({
            status: 'success',
            message: 'Verification created successfully',
            data: {
                token,
                verify_url,
                qr_data: qrDataUrl
            }
        });
    } catch (error) {
        console.error('💥 retryVerify error:', error.message);
        return res.status(500).json({
            status: 'error',
            message: 'Internal server error',
            error: error.message
        });
    }
};

exports.checkIdenfyToken = async (req, res) => {
    const { scanRef } = req.body;
    if (!scanRef) {
        return res.json({ status: 'error', message: 'Invalid input' });
    }
    const iToken = {
        scanRef
    };
    try {
        console.log("iToken", iToken);
        const response = await axios.post(
            "https://ivs.idenfy.com/api/v2/status",
            iToken, {
            auth: {
                // username: "MqQuxwqdY4r",
                // password: "LOjIiF3apWISOWB4UGDW"
                username: "zRf88d0uCAk",
                password: "2IK73MlssycZlXhkKb10"
            }
        });
        if (response?.data) {
            res.json({ status: 'success', idenfyData: response?.data });
        } else {
            return res.json({ status: 'error', message: 'Unable to check iDenfy token' });
        }
    } catch (error) {

        return res.json({ status: 'error', message: 'Unable to check iDenfy token' });
    }
}
exports.idenfyWebhook = async (req, res) => {
    const pool = mysql.createPool({
        host: process.env.WH_DB_HOST,
        port: process.env.WH_DB_PORT,
        user: process.env.WH_DB_USER,
        password: process.env.WH_DB_PASS,
        database: process.env.WH_DB_NAME,
        waitForConnections: true,
        connectionLimit: 1,
        queueLimit: 0
    });
    const query = (sql, params) => {
        return new Promise((resolve, reject) => {
            pool.query(sql, params, (error, results) => {
                if (error) return reject(error);
                resolve(results);
            });
        });
    };

    const json = req.body;
    // const connection = await pool.getConnection();
    // console.log(connection);
    // return;
    // console.log(json)
    try {
        await query('START TRANSACTION');

        const ipv4UserIP = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
        const wh = JSON.stringify(json);
        const timex = new Date().toISOString().slice(0, 19).replace('T', ' ');

        // Insert webhook log
        await query(
            "INSERT INTO `webhookiplog`(`webhook`, `ip`, `data`, `created_at`, `updated_at`) VALUES (?, ?, ?, ?, ?)",
            ['Idenfy', ipv4UserIP, wh, timex, timex]
        );

        const { clientId, scanRef, final, status, data } = json;

        // console.log(clientId, scanRef, final, status, data)
        const docNumber = data?.docNumber?.replace(/\s+/g, '') || null;
        const docFirstName = data?.docFirstName || null;
        const docLastName = data?.docLastName || null;

        if (final) {
            // Fetch user details
            const userResult = await query(
                "SELECT `first`,`last`,`email`,`phone`,`autoverref`,`pidv`,`namev`,`pidno`,`isVerified`,`isEmailVerified` FROM `users` WHERE `id` = ?",
                [clientId]
            );
            const datauser2 = userResult[0];
            // console.log(datauser2)
            // Check for duplicate document number

            if (docNumber && docNumber.trim() !== '') {
                const checkDocResult = await query(
                    "SELECT `id` FROM `users` WHERE `pidno` = ?",
                    [docNumber]
                );
                if (checkDocResult.length > 0) {
                    const dataCheckDoc = checkDocResult[0];
                    if (parseInt(dataCheckDoc.id) !== parseInt(clientId)) {
                        if (datauser2.isVerified != '1') {
                            await query(
                                "UPDATE `users` SET `status` = '5', `pidv` = '3', `namev` = '3', `autoverify` = '1',`isVerified` = '3', `idenfy_webhook`= ?, `autoverauth` = NULL, `autoverref` = NULL, `is_duplicate`='1', `prev_account`=? WHERE `id` = ?",
                                [wh, dataCheckDoc.id, clientId]
                            );

                            await query(
                                "UPDATE `users` SET `is_duplicate`='1', `prev_account`=? WHERE `id` = ?",
                                [clientId, dataCheckDoc.id]
                            );

                            // await sendMail(datauser2.email, datauser2.first, 'Verification Required!',
                            //     "<p>We are unable to complete your verification as the document provided has already been used.</p><p>Thank you for choosing SweepStake Mobi!</p>"
                            // );
                        }
                    }
                } else {
                    if (datauser2.isVerified != '1') {
                        if (status?.overall === 'APPROVED' && datauser2.autoverref === scanRef) {
                            await query(
                                "UPDATE `users` SET `status` = '1', `pidv` = '1', `namev` = '1', `pidno`=?, `cname` = 'AML System', `vid` = '', `vcode` = '', `vcode2` = '',isVerified = '1', `autoverify` = '2', `autoverauth` = '', `autoverref` = '', `idenfy_webhook`=? WHERE `id` = ?",
                                [docNumber, wh, clientId]
                            );

                            // await sendMail(datauser2.email, datauser2.first, 'Verification successful!',
                            //     "<p>Your Verification has been completed and you can now login to your wallet.</p><p>Thank you for choosing SweepStake Mobi!</p>"
                            // );
                        } else if (['DENIED', 'EXPIRED', 'SUSPECTED'].includes(status?.overall) && datauser2.autoverref === scanRef) {
                            await query(
                                "UPDATE `users` SET `status` = '5', `pidv` = '0', `namev` = '0', `autoverify` = '0', `autoverauth` = '', `autoverref` = '' WHERE `id` = ?",
                                [clientId]
                            );

                            if (status?.overall !== 'EXPIRED') {
                                await query(
                                    "INSERT INTO `failedvers` (`userid`,`webhook`,`created_at`) VALUES (?,?,?)",
                                    [clientId, wh, timex]
                                );
                            }

                            // await sendMail(datauser2.email, datauser2.first, 'Verification Required!',
                            //     "<p>Your Verification has been failed and you can try to login to your wallet to reinitiate your verification.</p><p>Thank you for choosing SweepStake Mobi!</p>"
                            // );
                        }
                    }
                }
            }
        }

        await query('COMMIT');
        return res.status(200).json('OK');


    } catch (error) {
        console.error('Error:', error);
        await query('ROLLBACK');
        return res.status(500).send('Internal Server Error');
    } finally {
        pool.end((err) => {
            if (err) console.error('Error closing the connection pool:', err);
        });
    }
};
exports.updateIdenfyUser = async (req, res) => {
    try {
        const { verifymobi_token, idenfyResponse } = req.body;
        const user = await KioskUser.findOne({ where: { verifymobi_token: verifymobi_token } })
        if (!user) {
            return res.json({ status: 'error', message: 'User not found' })
        }
        user.idenfy_verified = '1'
        user.idenfy_response = idenfyResponse
        await user.save();
        const token = jwt.sign(
            { id: user.id, phone: user.phone },
            process.env.JWT_SECRET,
        );
        res.json({ status: 'success', message: 'User successfully verified', accessToken: token })
    } catch (error) {
        return res.json({ status: 'error', message: error?.message })

    }
}
exports.verifyMobiPoll = async (req, res) => {
    try {
        const { scanRef } = req.body
        const user = await KioskUser.findOne({ where: { idenfy_scanRef: scanRef } })
        if (!user) {
            return res.json({ status: 'error', message: 'User not found' })
        }
        const iToken = {
            scanRef
        };
        console.log("iToken", iToken);
        const response = await axios.post(
            "https://ivs.idenfy.com/api/v2/status",
            iToken, {
            auth: {

                username: "zRf88d0uCAk",
                password: "2IK73MlssycZlXhkKb10"
            }
        });
        if (response?.data) {

            const status = response?.data?.status
            if (['EXPIRED', 'DENIED', 'SUSPECTED'].includes(status)) {

                return res.json({
                    status: 'success',
                    message: 'Verification failed',
                    verification_status: 'failed',
                    idenfyData: response?.data

                })
            } else if (status == 'APPROVED') {

                user.idenfy_verified = '1';
                user.idenfy_response = response?.data
                await user.save();

                return res.json({
                    status: 'success',
                    message: 'Verification successful',
                    verification_status: 'success',
                    idenfyData: response?.data


                })
            } else {
                return res.json({
                    status: 'success',
                    message: 'Verification under process',
                    verification_status: 'waiting',
                    idenfyData: response?.data
                })
            }

        } else {
            return res.json({ status: 'error', message: 'Unable to check iDenfy token' });
        }

    } catch (error) {
        return res.json({ status: 'error', message: error?.message })
    }
}
