import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import applicationsRouter from "./applications";
import adminRouter from "./admin";
import partnerRouter from "./partner";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(applicationsRouter);
router.use(adminRouter);
router.use(partnerRouter);

export default router;
