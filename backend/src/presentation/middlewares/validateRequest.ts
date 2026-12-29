import { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodSchema, ZodError } from "zod";
import { AppError } from "../../utils/errors/AppError";

export const validateBody = (schema: ZodSchema): RequestHandler => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        try {
            req.body = schema.parse(req.body);
            next();
        } catch (err) {
            if (err instanceof ZodError) {
                next(new AppError(err.issues[0]?.message ?? "Validation failed", 400));
                return;
            }
            next(err);
        }
    };
};
