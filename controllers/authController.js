import { loginUser } from '../services/authService.js';
import { sendResetEmail } from '../services/emailService.js';
import db from '../config/db.js';
import crypto from 'crypto';

export const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const token = await loginUser(email, password);

    // Set token in httpOnly cookie
    await res.cookie('token', token, {
      httpOnly: true,
      secure: false, // Set true in production (HTTPS)
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.json({ message: 'Login successful', token});
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
  if (users.length === 0) return res.status(404).send('Email not found');

  const token = crypto.randomBytes(32).toString('hex');
  const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await db.execute(
    'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE email = ?',
    [token, expiry, email]
  );

  await sendResetEmail(email, token);
  res.send('Reset link sent to email');
};

export const showResetForm = async (req, res) => {
  const { token } = req.params;

  const [users] = await db.execute(
    'SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
    [token]
  );

  if (users.length === 0) return res.send('Invalid or expired token');

  res.send(`
    <form method="POST" action="/reset-password">
      <input type="hidden" name="token" value="${token}" />
      <label>New Password:</label><br/>
      <input type="password" name="password" required /><br/>
      <button type="submit">Reset Password</button>
    </form>
  `);
};

export const resetPassword = async (req, res) => {
  const { token, password } = req.body;

  const [users] = await db.execute(
    'SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
    [token]
  );

  if (users.length === 0) return res.send('Invalid or expired token');

  await db.execute(
    'UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
    [password, users[0].id]
  );

  res.redirect('/login');
};

export const logout = (req, res) => {
  res.clearCookie('token').json({ message: 'Logged out successfully' });
};
