import type { Response, Request } from 'express';
import { loginSchema, registerSchema } from './auth.dto';
import { AuthService } from './auth.service';

export class AuthController {
  static async register(this: void, req: Request, res: Response) {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json(parsed.error);

    const name = parsed.data.name ?? parsed.data.email.split('@')[0];
    const user = await AuthService.registerUser(
      parsed.data.email,
      name,
      parsed.data.password,
      parsed.data.role,
    );

    res.status(201).json({ id: user.id, email: user.email });
  }

  /**
   * Recibe la información y almacena el token generado en las cookies
   */
  static async login(this: void, req: Request, res: Response) {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json(parsed.error);

    const result = await AuthService.loginUser(
      parsed.data.email,
      parsed.data.password,
    );

    res.cookie('access_token', result.token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
      path: '/',
    });

    return res.json({
      message: 'Usuario logueado exitosamente',
      user: result.user,
    });
  }

  /**
   * Revoca la validez del token de acceso guardado en la cookie
   */
  static logout(this: void, _: Request, res: Response) {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    });

    res.sendStatus(204);
  }

  static async userInfo(this: void, req: Request, res: Response) {
    const user = req.user!;
    const response = await AuthService.getUserInfo(user.id);

    res.status(200).json(response);
  }
}
