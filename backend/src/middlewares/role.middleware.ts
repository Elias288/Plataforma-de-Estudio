import { Role } from '@/generated/prisma/client';
import { NextFunction, Request, Response } from 'express';

export function authorizeRole(allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'No autorizado' });

    if (!allowedRoles.includes(req.user.role))
      return res.status(403).json({ message: 'Prohibido' });

    next();
  };
}
