# Atlantic City · Sistema de gestión de clientes

## Requisitos
Node.js 18+ y SQL Server (Express, Developer o una instancia 2019/2022) con SQL Server Management Studio.

## 1. Base de datos en SSMS
1. Abre SSMS y conéctate a tu instancia.
2. Abre `server/schema.sql`, ejecútalo completo (F5).
3. Si el inicio de sesión `sa` no funciona, activa en la instancia la autenticación de SQL Server
   (clic derecho en el servidor > Propiedades > Seguridad > "Modo de autenticación de SQL Server y de Windows")
   y reinicia el servicio.

## 2. Backend
    cd server
    npm install

Configura las variables de conexión. En PowerShell:

    $env:DB_SERVER="localhost"; $env:DB_USER="sa"; $env:DB_PASSWORD="tu_clave"
    npm run seed      # crea roles y admin (admin / admin123)
    npm start         # API en http://localhost:3000

Si tu instancia tiene nombre (por ejemplo SQL Server Express), usa `DB_SERVER="localhost\SQLEXPRESS"`.

## 3. Frontend
    cd client
    npm install
    npm run dev       # http://localhost:5173

## 4. Pruebas
    cd server
    npm test

Las pruebas de integración usan la base real. Crean y eliminan un cliente con documento 99999999.

## Alcance
Incluye login/logout, listado, búsqueda, registro, desactivación lógica y control de roles en el servidor.
Pendiente en la interfaz: pantalla de edición (la API PUT ya existe) y administración de usuarios.
