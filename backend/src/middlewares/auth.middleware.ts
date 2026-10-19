import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import { prisma } from '@/config/db';
import { AppError } from '@/errors/app.error';

interface JwtPayload {
  userId: string;
  role: string;
}

/**
 * Middleware que captura el token de acceso y lo valida.
 * Ref: decision-autenticacion-por-cookie.md
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies.access_token;

  if (!token || typeof token !== 'string')
    return res.status(401).json({ message: 'No autenticado' });

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });
    if (!user) throw new AppError('Usuario no encontrado', 404);

    req.user = {
      id: user.id,
      role: user.role,
    };
    next();
  } catch {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
}
