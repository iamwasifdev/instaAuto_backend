import type { Request, Response, NextFunction } from 'express'; // Added space after 'type'
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: 'user' | 'driver' |"admin";
  };
}

export const protect = (req: AuthRequest, res: Response, next: NextFunction): void => {
  let token;

  // 1. Check if header exists AND starts with Bearer
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // CRITICAL FIX: Add 'return' here
      if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
        return; 
      }

      // Verify token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'kashmir_auto_super_secret_key'
      ) as { id: string; role: 'user' | 'driver'|"admin" };

      req.user = {
        id: decoded.id,
        role: decoded.role
      };

      next(); // Success! Move on.
      return; // Stop here.

    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
      return;
    }
  }

  // 2. CRITICAL FIX: Handle case where there are NO headers at all
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};