# Portfolio Backend

NestJS + GraphQL + MongoDB. Sirve datos del portfolio de Lucas Santillan.

## Endpoints
- `POST /graphql` — GraphQL API
- Playground en dev: `/graphql`

## Variables de entorno
Ver `.env.example`.

## Seed admin user
```bash
SEED_USERNAME=lucas SEED_PASSWORD='xxxx' npm run seed
```

## Local
```bash
npm install
npm run start:dev
```

## Licencia

El código fuente propio se distribuye bajo la [licencia MIT](LICENSE). Quedan fuera de esta licencia las marcas, los logotipos, las fotografías, las capturas de pantalla y los documentos personales, incluidos los CV y las cartas de presentación. Los materiales de terceros conservan sus respectivas licencias.
