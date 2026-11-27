import { createApiApp } from "../server/app";

// Vercel Serverless Function entrypoint handling all /api/* routes
const app = createApiApp({ attachErrorHandler: true });

export default app;
