import express from 'express';
import { forgotPassword, resetPassword, showResetForm, signIn } from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';


const router = express.Router();

router.post('/signin', signIn);
router.post('/forgot-password', forgotPassword);
router.get('/reset-password/:token', showResetForm);
router.post('/reset-password', resetPassword);

router.get('/admin', verifyToken, authorizeRoles('Admin'), (req, res) => {
     console.log(' Decoded JWT user:', req.user);
     res.send('Welcome Admin');
});

router.get('/instructor', verifyToken, authorizeRoles('Instructor'), (req, res) => {
  res.send('Welcome Instructor');
});

router.get('/center', verifyToken, authorizeRoles('Center'), (req, res) => {
  res.send('Welcome Center');
});

export default router;
