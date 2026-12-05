# Atlantic City · Sistema de gestión de clientes

## Requisitos
Node.js 18+ y SQL Server (Express, Developer o una instancia 2019/2022) con SQL Server Management Studio.

## 1. Base de datos en SSMS
1. Abrir SSMS y conéctate a tu instancia.
2. Abrir `server/schema.sql`, ejecútalo completo (F5).

## 2. Backend
    cd server
    npm install

Configura las variables de conexión. En PowerShell:

    $env:DB_SERVER="localhost"; $env:DB_USER="sa"; $env:DB_PASSWORD="123456"
    npm run seed      
    npm start         

## 3. Frontend
    cd client
    npm install
    npm run dev

## 4. Pruebas
    cd server
    npm test
