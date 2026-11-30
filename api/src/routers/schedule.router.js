import { Router } from "express";

import { isAuthenticated } from "../middlewares/auth.middleware.js";

import { scheduleController } from "../controllers/index.js";

const scheduleRouter = Router();

scheduleRouter.get("/", isAuthenticated, scheduleController.getAll);
scheduleRouter.post("/", isAuthenticated, scheduleController.createOrUpdate);
scheduleRouter.delete("/:scheduleId", isAuthenticated, scheduleController.remove);

export default scheduleRouter;