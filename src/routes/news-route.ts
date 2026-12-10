import { Router } from "express";
import { authenticatedMiddleware } from "../middlewares/authenticated-middleware.ts";
import { authorizedMiddleware } from "../middlewares/authorized-middleware.ts";
import { newsRepository } from "../repositories/news-repository.ts";
import { NewsReadService } from "../services/news/news-read-service.ts";
import { NewsReadController } from "../controllers/news/news-read-controller.ts";
import { NewsDeleteService } from "../services/news/news-delete-service.ts";
import { NewsDeleteController } from "../controllers/news/news-delete-controller.ts";
import { NewsCreateService } from "../services/news/news-create-service.ts";
import { NewsCreateController } from "../controllers/news/news-create-controller.ts";
import { NewsUpdateService } from "../services/news/news-update-service.ts";
import { NewsUpdateController } from "../controllers/news/news-update-controller.ts";
import { NewsSearchService } from "../services/news/news-search-service.ts";
import { NewsSearchController } from "../controllers/news/news-search-controller.ts";
import { validateSchemaMiddleware } from "../middlewares/validate-schema-middleware.ts";
import { newsSchemaUpdateValidation, newsSchemaCreateValidation, searchQueryValidation } from "../validation/news-schema-validation.ts";
import { CUSTOMER_ROLES } from "../configs/customer-constants-config.ts";

const newsRouter = Router();

const newsReadService = new NewsReadService(newsRepository);
const newsReadController = new NewsReadController(newsReadService);

const newsDeleteService = new NewsDeleteService(newsRepository);
const newsDeleteController = new NewsDeleteController(newsDeleteService);

const newsUpdateService = new NewsUpdateService(newsRepository);
const newsUpdateController = new NewsUpdateController(newsUpdateService);

const newsCreateService = new NewsCreateService(newsRepository);
const newsCreateController = new NewsCreateController(newsCreateService);

const newsSearchService = new NewsSearchService(newsRepository);
const newsSearchController = new NewsSearchController(newsSearchService);

newsRouter.post("/", 
    validateSchemaMiddleware(newsSchemaCreateValidation), 
    authenticatedMiddleware,
    authorizedMiddleware([CUSTOMER_ROLES.ADMIN, CUSTOMER_ROLES.EDITOR, CUSTOMER_ROLES.JOURNALIST]), 
    newsCreateController.create.bind(newsCreateController)
);

newsRouter.get("/:id", 
    newsReadController.findById.bind(newsReadController)
);

newsRouter.put("/:id", 
    validateSchemaMiddleware(newsSchemaUpdateValidation), 
    authenticatedMiddleware,
    authorizedMiddleware([CUSTOMER_ROLES.ADMIN, CUSTOMER_ROLES.EDITOR]), 
    newsUpdateController.updateById.bind(newsUpdateController)
);

newsRouter.delete("/:id", 
    authenticatedMiddleware, 
    authorizedMiddleware([CUSTOMER_ROLES.ADMIN, CUSTOMER_ROLES.EDITOR]), 
    newsDeleteController.deleteById.bind(newsDeleteController)
);

newsRouter.get("/", validateSchemaMiddleware(searchQueryValidation, "query"), newsSearchController.searchOffsetBased.bind(newsSearchController));

export { newsRouter };