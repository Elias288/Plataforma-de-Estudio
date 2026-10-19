# Decisión arquitectónica: autenticación mediante cookies

## Contexto

La API utilizaba un JWT enviado manualmente en el header `Authorization` de cada petición protegida.

Se decidió cambiar el mecanismo de transporte del token para utilizar una cookie HTTP llamada `access_token`.

## Decisión

El endpoint de autenticación establece la cookie y los clientes compatibles la envían en las peticiones posteriores. Express utiliza `cookie-parser` para exponer las cookies recibidas en `req.cookies`.

## Motivos

- Evitar que los clientes tengan que extraer y administrar manualmente el JWT.
- Centralizar el transporte de la credencial de sesión.
- Permitir configurar atributos de seguridad propios de las cookies HTTP.
- Simplificar las pruebas de endpoints protegidos desde clientes HTTP que mantienen un cookie jar.

## Consecuencias

- Los clientes deben conservar y enviar la cookie correctamente.
- Los clientes que dependían del header `Authorization` pueden requerir modificaciones.
- El backend debe gestionar la creación, validación, expiración y eliminación de la cookie.
- El uso de cookies requiere evaluar CSRF, CORS y las políticas `SameSite` según el despliegue.
- `HttpOnly` reduce la exposición del JWT a JavaScript, pero no sustituye las demás medidas de seguridad.

## Alcance

Esta decisión modifica el transporte del token. No implica necesariamente cambiar el formato del JWT, su firma, las reglas de autorización ni el modelo de usuarios.
