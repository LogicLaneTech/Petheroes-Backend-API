
const {
  Users, Pets, PetImages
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

exports.getPets = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const search = (req.query.search || '').trim();

    let where = {};

    if (search) {

      const matchedUsers = await Users.findAll({
        where: {
          [Op.or]: [
            { firstName: { [Op.like]: `%${search}%` } },
            { lastName: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { phone: { [Op.like]: `%${search}%` } },
          ],
        },
        attributes: ['id'],
      });

      const userIds = matchedUsers.map((u) => u.id);


      where = {
        [Op.or]: [

          { name: { [Op.like]: `%${search}%` } },
          { type: { [Op.like]: `%${search}%` } },
          { category: { [Op.like]: `%${search}%` } },
          { breed: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } },
          { slug: { [Op.like]: `%${search}%` } },
          { city: { [Op.like]: `%${search}%` } },
          { state: { [Op.like]: `%${search}%` } },
          { zipcode: { [Op.like]: `%${search}%` } },

          ...(userIds.length
            ? [{ posted_by: { [Op.in]: userIds } }]
            : []),
        ],
      };
    }

    const { count, rows: pets } = await Pets.findAndCountAll({
      where,
      include: [
        {
          model: Users,
          as: 'User',
          attributes: { exclude: ['password', 'otp'] },
        },
        {
          model: PetImages,
          as: 'PetImages',
          separate: true,        // 👈 load images in a separate query
        },
      ],
      offset,
      limit,
      order: [['created_at', 'DESC']],
      // distinct: true,        // often no longer needed here
      subQuery: false,
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      status: 'success',

      page,
      limit,
      total: count,
      totalPages,

      pets,
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token is invalid or has expired' });
    }
    console.error(error);
    res.status(500).send('Internal server error');
  }
};
exports.getPetsByMe = async (req, res) => {
  try {
    // ------------------- AUTH CHECK -------------------
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader) return res.status(401).send('Authorization header is missing');

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).send('Token is missing');

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const user = await Users.findOne({
      where: { id: userId },
      attributes: { exclude: ['created_at', 'updated_at', 'otp'] }
    });
    if (!user) return res.send('User not found');

    if (user.type !== 'BOTH' && user.type !== 'SELLER') {
      return res.json({ status: 'error', message: 'Insufficient permission' });
    }

    // ------------------- PAGINATION -------------------
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 3;
    const offset = (page - 1) * limit;

    const search = (req.query.search || '').trim();

    // ------------------- BASE WHERE (MANDATORY USER FILTER) -------------------
    let where = {
      posted_by: userId   // <<----- ONLY USER'S PETS
    };

    // ------------------- SEARCH LOGIC -------------------
    if (search) {

      const matchedUsers = await Users.findAll({
        where: {
          [Op.or]: [
            { firstName: { [Op.like]: `%${search}%` } },
            { lastName: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { phone: { [Op.like]: `%${search}%` } },
          ],
        },
        attributes: ['id'],
      });

      const userIds = matchedUsers.map((u) => u.id);

      where = {
        posted_by: userId,   // keep filter applied
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { type: { [Op.like]: `%${search}%` } },
          { category: { [Op.like]: `%${search}%` } },
          { breed: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } },
          { slug: { [Op.like]: `%${search}%` } },
          { city: { [Op.like]: `%${search}%` } },
          { state: { [Op.like]: `%${search}%` } },
          { zipcode: { [Op.like]: `%${search}%` } },
          ...(userIds.length
            ? [{ posted_by: { [Op.in]: userIds } }]
            : []),
        ],
      };
    }

    // ------------------- FETCH PETS -------------------
    const { count, rows: pets } = await Pets.findAndCountAll({
      where,
      include: [
        {
          model: Users,
          as: 'User',
          attributes: { exclude: ['password', 'otp'] },
        },
        {
          model: PetImages,
          as: 'PetImages',
          separate: true,        // 👈 load images in a separate query

        },
      ],
      offset,
      limit,
      order: [['created_at', 'DESC']],
      // distinct: true,
      subQuery: false,
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      status: 'success',

      page,
      limit,
      total: count,
      totalPages,

      pets,
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token is invalid or has expired' });
    }
    console.error(error);
    res.status(500).send('Internal server error');
  }
};

exports.getPet = async (req, res) => {
  try {
    const { id, slug } = req.query;

    if (!id && !slug) {
      return res.json({ status: 'error', message: 'Provide id or slug' });
    }

    let where = {};

    if (id) {
      where.id = id;
    } else if (slug) {
      where.slug = slug;
    }

    const pet = await Pets.findOne({
      where,
      include: [
        {
          model: Users,
          as: 'User',
          attributes: { exclude: ['password', 'otp'] },
        },
        {
          model: PetImages,
          as: 'PetImages',
        }
      ]
    });

    if (!pet) {
      return res.json({ status: 'error', message: 'Pet not found' });
    }

    res.json({ status: 'success', pet });

  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token is invalid or has expired' });
    }
    console.error(error);
    res.status(500).send('Internal server error');
  }
};
function generateSlug(type, name) {
  const clean = (type + ' ' + name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')   // replace non-alphanumeric with dash
    .replace(/^-+|-+$/g, '');      // trim dashes

  const random = Math.random().toString(36).substring(2, 7); // 5-char random

  return `${clean}-${random}`;
}
exports.listPet = async (req, res) => {
  try {
    const { name, type, category, breed, age_years, age_months, description, price, address_1, address_2, city, state, zipcode } = req.body
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader) return res.status(401).send('Authorization header is missing');

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).send('Token is missing');

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const user = await Users.findOne({
      where: { id: userId },
      attributes: { exclude: ['created_at', 'updated_at', 'otp'] }
    });
    if (!user) return res.send('User not found');
    // console.log(user)
    if (user.type !== 'BOTH' && user.type !== 'SELLER') {
      return res.json({ status: 'error', message: 'Insufficient permission' })
    }
    const slug = generateSlug(type, name)
    const newPet = await Pets.create({
      name,
      type,
      category,
      breed,
      age_years,
      age_months,
      description,
      price,
      posted_by: user?.id,
      slug: slug,
      address_1,
      address_2,
      city,
      state,
      zipcode
    })
    res.json({ status: 'success', pet: newPet });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token is invalid or has expired' });
    }
    console.error(error);
    res.status(500).send('Internal server error');
  }
}
