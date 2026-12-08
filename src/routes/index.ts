import { Router } from "express";
import { newsRouter } from "./news-route.ts";
import { contactRouter } from "./contact-route.ts";
import { customerRouter } from "./customer-route.ts";

const router = Router();

router.use("/api/v1/news", newsRouter);
router.use("/api/v1/contacts", contactRouter);
router.use("/api/v1/customers", customerRouter);

export { router };
