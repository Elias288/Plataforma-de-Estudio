# Referencia de autenticación

## Mecanismo

La API utiliza un JWT transportado mediante una cookie HTTP denominada `access_token`.

## Cookie de autenticación

| Propiedad          | Descripción                                          |
| ------------------ | ---------------------------------------------------- |
| Nombre             | `access_token`                                       |
| Contenido          | JWT de acceso                                        |
| Establecimiento    | Header `Set-Cookie` de la respuesta de autenticación |
| Envío              | Header `Cookie` de las peticiones posteriores        |
| Lectura en Express | `req.cookies.access_token`                           |

Los atributos `HttpOnly`, `Secure`, `SameSite`, `Path` y la duración deben corresponder a la configuración real del backend.

## Comportamiento esperado

| Situación                                    | Respuesta esperada                          |
| -------------------------------------------- | ------------------------------------------- |
| Credenciales válidas                         | La API establece la cookie de autenticación |
| Cookie ausente                               | `401 Unauthorized` en endpoints protegidos  |
| JWT inválido o expirado                      | `401 Unauthorized`                          |
| Usuario autenticado sin permisos suficientes | `403 Forbidden`                             |

Los códigos definitivos dependen de la implementación de cada endpoint.

## Compatibilidad

Los clientes que anteriormente enviaban `Authorization: Bearer <token>` deben adaptarse al mecanismo de cookies si el backend ya no acepta el header anterior.
