# Configurar la autenticación mediante cookies

## Objetivo

Configurar Express para leer el JWT desde la cookie `access_token` y utilizarlo en el middleware de autenticación.

## 1. Instalar dependencias

```bash
pnpm add cookie-parser
pnpm add -D @types/cookie-parser
```

## 2. Configurar Express

Registrar `cookie-parser` antes de las rutas que requieren autenticación.

```ts
import express from "express";
import cookieParser from "cookie-parser";

const app = express();

app.use(express.json());
app.use(cookieParser());
```

## 3. Obtener el token

El middleware puede leer la cookie de la siguiente manera:

```ts
const token = req.cookies.access_token;

if (typeof token !== "string") {
  return res.status(401).json({
    message: "No autenticado",
  });
}
```

A continuación, debe validar el JWT y autorizar la petición según las reglas de la aplicación.

## 4. Consideraciones de seguridad

- Configurar `HttpOnly` para impedir el acceso a la cookie desde JavaScript del navegador.
- Utilizar `Secure` en producción cuando la aplicación se sirva mediante HTTPS.
- Definir `SameSite`, `Path` y, cuando corresponda, `Max-Age` o `Expires`.
- Implementar una estrategia de protección CSRF adecuada para el contexto de la aplicación.
- No registrar ni exponer el valor del JWT en logs o respuestas innecesarias.

## Resultado

Express puede acceder al token mediante `req.cookies.access_token` y el middleware puede validar la sesión sin depender del header `Authorization`.
