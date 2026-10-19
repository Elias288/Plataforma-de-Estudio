import express from 'express';
import cors from 'cors';
import { authRouter } from './modules/auth/auth.routes';
import courseRoutes from './modules/courses/course.routes';
import { errorHandler } from './middlewares/error.middleware';
import { userRouter } from './modules/user/user.routes';
import cookieParser from 'cookie-parser';

export const app = express();

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.use('/auth', authRouter);
app.use('/user', userRouter);
app.use('/courses', courseRoutes);

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'Backend running',
  });
});

app.use(errorHandler);
