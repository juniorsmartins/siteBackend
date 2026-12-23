import { Router } from "express";
import { newsRouter } from "./news-route.ts";
import { contactRouter } from "./contact-route.ts";
import { customerRouter } from "./customer-route.ts";
import { loginRouter } from "./login-route.ts";
import { fileRouter } from "./file-route.ts";
import { iaRouter } from "../ias/routes/ia-route.ts";
import { aboutRouter } from "./about-route.ts";

const router = Router();

router.use("/api/v1/login", loginRouter);
router.use("/api/v1/customers", customerRouter);
router.use("/api/v1/contacts", contactRouter);
router.use("/api/v1/news", newsRouter);
router.use("/api/v1/files", fileRouter);
router.use("/api/v1/ia", iaRouter);
router.use("/api/v1/about", aboutRouter);

export { router };
