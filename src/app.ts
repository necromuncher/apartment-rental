import cors from "cors";
import express, { type Express } from "express";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import apiRoutes from "./routes";
import webhookRoutes from "./routes/webhook.routes";

export function createApp(): Express {
  const app = express();

  app.use(cors());

  // Serve a minimal UI for quick manual testing at /ui
  app.use('/ui', express.static('public'));

  // Root info route (helps avoid accidental 404s on `/`)
  app.get("/", (_req, res) => {
    res.json({ message: "Apartment-backend API", debug: "/api/debug/routes", apiRoot: "/api" });
  });

  // Webhook route MUST receive raw body before JSON parsing
  app.use(
    "/api/webhooks",
    express.raw({ type: "application/json", limit: "1mb" }),
    webhookRoutes,
  );

  app.use(express.json({ limit: "1mb" }));
  app.use("/api", apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
