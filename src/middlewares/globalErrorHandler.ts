import { NextFunction, Request, Response } from "express"
import { Prisma } from "../../generated/prisma/client";

function errorHandler (err: any, req: Request, res: Response, next: NextFunction) {

  let statusCode = 500;
  let errorMessage = "Internal Server Error";
  let errorDetails = err;

//   prismaValidationError Handling
  if(err instanceof Prisma.PrismaClientValidationError){
    statusCode = 400;
    errorMessage = "You provided incorrect field type or missing fields!"
  }

//   prismaClientKnownRequestError

  if(err instanceof Prisma.PrismaClientKnownRequestError){
    if(err.code === "P2025"){
        statusCode = 400;
        errorMessage = "Operation Failed! No data found for update!"
    }
    else if(err.code === "2002"){
        statusCode = 400;
        errorMessage = "Duplicate Key Error"
    }
    else if(err.code === "2003"){
        statusCode = 400;
        errorMessage = "Unique key constraint failed! You can not Update this field"
    }
  }else if(err instanceof Prisma.PrismaClientUnknownRequestError){
    statusCode = 500;
    errorMessage = "Error Occurred during Query Execution!"
  }
  else if(err instanceof Prisma.PrismaClientRustPanicError){
    statusCode = 500;
    errorMessage = "An unexpected internal error occurred. Please try again later."
  }
  else if(err instanceof Prisma.PrismaClientInitializationError){
    
     if(err.errorCode === "P1000"){
        statusCode = 401;
        errorMessage = "Authentication Failed. Please check your Credentials"
     }
     else if(err.errorCode === "P1001"){
        statusCode = 400;
        errorMessage = "Database Server Not Responding! Please Try Later"
     }
  }
  
  res.status(statusCode)
  res.json({
    message: errorMessage,
    error: errorDetails
  })
}

export default errorHandler;
