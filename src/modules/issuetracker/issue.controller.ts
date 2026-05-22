import type { Request, Response } from "express"
import { issueService } from "./issue.service";
import sendResponse from "../../utility/sendResponse";


const createIssue = async (req: Request, res: Response) => {

    try {

        const userID = req.user?.id;
        console.log("User ID from JWT Payload:", userID);

        const result = await issueService.createIssueIntoDB(req.body, userID);
        // console.log("Issue Controller:", req.user);

        console.log("Issue Controller:", req.user?.id);


        console.log(result);

        // res.status(201).json({
        //     success: true,
        //     message: "Issue created successfully",
        //     data: result,
        // });


        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Issue created successfully",
            data: result,
        });


    }

    catch (error: any) {
        // res.status(500).json({
        //     success: false,
        //     message: "Failed to create issue",
        //     error: error.message,
        // });


        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: "Failed to create issue",
            error: error.message,
        });


    }

}


const getAllIssues = async (req: Request, res: Response) => {

    try {

        const query = req.query;

        const result = await issueService.getAllIssuesFromDB(query);

        console.log("query result:", result);

        // const { issues, reporterInfo } = result;

        // console.log("Issues:", issues);
        // console.log("Reporter Info:", reporterInfo);




        // res.status(200).json({
        //     success: true,
        //     message: "Issues retrieved successfully",
        //     data: result,
        // });

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Issues retrieved successfully",
            data: result,
        });

    }

    catch (error: any) {

        // res.status(500).json({
        //     success: false,
        //     message: "Failed to get issues",
        //     error: error.message,
        // });



        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: "Failed to get issues",
            error: error.message,
        });
    }

};





const getSingleIssue = async (req: Request, res: Response) => {

    const { id } = req.params;
    // console.log(req.params.id);

    console.log(id);

    try {
        const result = await issueService.getSingleIssueByIdFromDB(id as string);

        console.log(result);

        if (!result) {
            // return res.status(404).json({
            //     success: false,
            //     message: "Issue not found",
            //     data: {},
            // });

            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "Issue not found",
                data: {},
            });
        }

        // res.status(200).json({
        //     success: true,
        //     message: "Single Issue retrieved successfully",
        //     data: result,
        // });

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Single Issue retrieved successfully",
            data: result,
        });

    }

    catch (error: any) {
        // res.status(500).json({
        //     success: false,
        //     message: "Failed to get issue",
        //     error: error.message,
        // });

        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: "Failed to get issue",
            error: error.message,
        });
    }


};


const updateIssue = async (req: Request, res: Response) => {

    const { id } = req.params;

    try {

        const userID = req.user?.id;
        console.log("User ID from JWT Payload:", userID);

        const result = await issueService.updateIssueInDB(id as string, req.body, userID);

        console.log("Controller result:", result);


        if (!result) {
            // return res.status(404).json({
            //     success: false,
            //     message: "Issue not found",
            //     data: {},
            // });

            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "Issue not found",
                data: {},
            });
        }


        // res.status(200).json({
        //     success: true,
        //     message: "Issue updated successfully",
        //     data: result,
        // });


        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Issue updated successfully",
            data: result,
        });
    }

    catch (error: any) {
        // res.status(500).json({
        //     success: false,
        //     message: "Failed to update issue",
        //     error: error.message,
        // });

        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: "Failed to update issue",
            error: error.message,
        });
    }
};



const deleteIssue = async (req: Request, res: Response) => {

    const { id } = req.params;

    try {

        const result = await issueService.deleteIssueFromDB(id as string);

        console.log("Controller result:", result);

        if (result.rowCount === 0) {
            // return res.status(404).json({
            //     success: false,
            //     message: "Issue not found",
            //     data: {},
            // });


            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "Issue not found",
                data: {},
            });
        }

        // res.status(200).json({
        //     success: true,
        //     message: "Issue deleted successfully",
        //     data: {},
        // });


        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Issue deleted successfully",
            data: {},
        });

    }

    catch (error: any) {
        // res.status(500).json({
        //     success: false,
        //     message: "Failed to delete issue",
        //     error: error.message,
        // });

        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: "Failed to delete issue",
            error: error.message,
        });
    }
}


export const issueController = {
    createIssue,
    getAllIssues,
    getSingleIssue,
    updateIssue,
    deleteIssue,
}