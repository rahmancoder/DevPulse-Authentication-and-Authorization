import { Router } from "express";
import { issueController } from "./issue.controller";
import auth from "../../middleware/auth";
import { USER_ROLES } from "../../types";



const router = Router();

// router.post("/", issueController.createIssue);
router.post("/", auth(USER_ROLES.contributor, USER_ROLES.maintainer), issueController.createIssue);



router.get("/", issueController.getAllIssues);


router.get("/:id", issueController.getSingleIssue);


router.put("/:id", issueController.updateIssue);





export const issueRoutes = router;