import 'dotenv/config';

export function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set. See backend/.env.example.');
  return secret;
}

export const port = Number(process.env.PORT) || 5000;
export const isProduction = process.env.NODE_ENV === 'production';
