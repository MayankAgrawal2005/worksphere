import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import apiRoutes from "./routes/index.js";
import { env } from "./config/env.js";
import { requestIdMiddleware } from "./middleware/request-id.middleware.js";
import { errorHandler } from "./middleware/error-handler.middleware.js";

const app = express();

app.use(requestIdMiddleware);

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "4mb" }));
app.use(cookieParser());

app.use("/api/v1", apiRoutes);
app.use("/api", apiRoutes);

app.use(errorHandler);

export default app;
