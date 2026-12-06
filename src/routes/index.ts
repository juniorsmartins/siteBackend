import { Router } from "express";
import { newsRouter } from "./news-route.ts";
import { contactRouter } from "./contact-route.ts";

const router = Router();

router.use("/api/v1/news", newsRouter);
router.use("/api/v1/contacts", contactRouter);

export { router };
