# Cars Belén — Back End (Express + Prisma)

Las instrucciones completas para instalar y correr el proyecto están en el [README de la raíz](../README.md).

Resumen, con la base de datos ya encendida (`docker compose up -d` en la raíz):

```bash
cd server
cp .env.example .env          # Windows PowerShell: copy .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run create-admin -- correo@ejemplo.com ClaveSegura123 ADMIN   # primer usuario del panel
npm run dev                   # http://localhost:4000/health
```
