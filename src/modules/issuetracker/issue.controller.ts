import type { Request, Response } from "express"
import { issueService } from "./issue.service";


const createIssue = async (req: Request, res: Response) => {

    try {

        const userID = req.user?.id;
        console.log("User ID from JWT Payload:", userID);

        const result = await issueService.createIssueIntoDB(req.body, userID);
        // console.log("Issue Controller:", req.user);

        console.log("Issue Controller:", req.user?.id);


        console.log(result);

        res.status(201).json({
            success: true,
            message: "Issue created successfully",
            data: result,
        });


    }

    catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Failed to create issue",
            error: error.message,
        });
    }

}


const getAllIssues = async (req: Request, res: Response) => {

    try {

        const result = await issueService.getAllIssuesFromDB();

        console.log(result);

        // const { issues, reporterInfo } = result;

        // console.log("Issues:", issues);
        // console.log("Reporter Info:", reporterInfo);




        res.status(200).json({
            success: true,
            message: "Issues retrieved successfully",
            data: result,
        });

    }

    catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Failed to get issues",
            error: error.message,
        });
    }

};



export const issueController = {
    createIssue,
    getAllIssues,
}