import { buildApp } from './app.ts';

const app = buildApp();
await app.listen({ port: 3000 });
