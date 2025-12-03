const express = require('express');
const router = express.Router();
const multer = require('multer');


const rateLimit = require('express-rate-limit');
const upload = multer();

const auth = require('../controllers/Auth');
const pets = require('../controllers/Pets');


const ipLock = require('../middleware/ipLockMiddleware');
const ipLockWare = ipLock.ipLockMiddleware;

// const apiLogger = require('../middleware/apiLogger');

// 🔹 Apply logger to all /kiosk routes handled by this router
// router.use('/kiosk', apiLogger);


router.post('/login', auth.login);
router.post('/signup', auth.signup);
router.post('/resendSignupOTP', auth.resendSignupOTP);
router.post('/verifySignupOTP', auth.verifySignupOTP);

router.get('/getUser', auth.getUser);

router.get('/getPets', pets.getPets);
router.get('/getPetsByMe', pets.getPetsByMe);

router.get('/getPet', pets.getPet);

router.post('/listPet', pets.listPet);

const otpLoginLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minutes
    max: 5, // Limit each IP to 1 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
});
// Route to get all admins
// router.get('/admins', authController.getAllAdmins);


module.exports = router;