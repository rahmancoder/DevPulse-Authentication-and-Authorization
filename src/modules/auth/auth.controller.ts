import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utility/sendResponse";

const signUpUser = async (req: Request, res: Response) => {
    //  console.log(req.body);

    console.log("coonection ok");
    try {

        const result = await authService.signUpUserIntoDB(req.body);

        console.log(req.body);
        console.log(result);

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "User Signed Up Successfully",
            // data: result.rows[0],
            data: result,
        });

    }


    catch (error: any) {

        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: "Failed",
            error: error.message
        });

    };


    // res.status(201).json({
    //     message: "User signed up successfully",
    // });
}

// const loginUser = (req, res) => {
//     res.status(200).json({
//         message: "User logged in successfully",
//     });
// }

export const authController = {
    signUpUser,
    // loginUser,
}