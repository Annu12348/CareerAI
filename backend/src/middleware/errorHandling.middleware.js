const errorHandlingMiddleware = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const rawStatus = Number(error?.statusCode);
    const statusCode =
        Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus < 600
            ? rawStatus
            : 500;

    const isProd = process.env.NODE_ENV === "production";
    const isServerError = statusCode >= 500 || error?.isOperational === false;
    const requestId = req.requestId || req.headers["x-request-id"] || null;

    if (isServerError) {
        console.error(`[${statusCode}] ${req.method} ${req.originalUrl}`, {
            requestId,
            message: error?.message || "Internal server error",
            stack: error?.stack,
        });
    } else {
        console.warn(
            `[${statusCode}] ${req.method} ${req.originalUrl} - ${error?.message || "Request rejected"}`
        );
    }

    const message =
        statusCode >= 500 && isProd
            ? "Internal server error"
            : error?.message || "Internal server error";

    return res.status(statusCode).json({
        success: false,
        message,
        ...(error?.error && !(statusCode >= 500 && isProd) && {
            error: error.error,
        }),
    });
};

export default errorHandlingMiddleware;