import jwt from 'jsonwebtoken';

/** Sign a JWT carrying only the admin id and role. */
export default function generateToken(admin) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ id: admin._id.toString(), role: admin.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}
