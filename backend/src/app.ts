import express from "express";
import cors from "cors";
import apiRoutes from "./routes/index.js";

import { env } from "./config/env.js";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());

app.use("/api", apiRoutes);

export default app;