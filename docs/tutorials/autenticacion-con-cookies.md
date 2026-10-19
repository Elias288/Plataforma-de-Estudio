# Autenticación con cookies

## Objetivo

Aprender a iniciar sesión en la API y consumir endpoints protegidos utilizando una cookie de autenticación.

## Requisitos previos

- Backend iniciado y accesible.
- Usuario registrado.
- Cliente HTTP, como REST Client de VS Code.

## Pasos

### 1. Iniciar sesión

Enviar una petición `POST` al endpoint de login con las credenciales del usuario.

```http
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "email": "{{email}}",
  "password": "{{password}}"
}
```

La respuesta establece la cookie `access_token` mediante el header `Set-Cookie`.

### 2. Consumir un endpoint protegido

Una vez iniciada la sesión, ejecutar una petición a un endpoint protegido:

```http
GET {{baseUrl}}/users/userInfo
```

El cliente debe enviar automáticamente la cookie almacenada.

### 3. Verificar el resultado

- `200 OK`: la petición fue autenticada y procesada correctamente.
- `401 Unauthorized`: no se proporcionó una credencial válida o la sesión no es válida.

## Resultado esperado

El usuario puede acceder a los recursos protegidos sin extraer manualmente el JWT ni construir un header `Authorization`.

## Solución de problemas

Si la petición devuelve `401`, comprobar que el login haya sido exitoso, que el cliente haya almacenado la cookie y que esta se envíe en la siguiente petición.
