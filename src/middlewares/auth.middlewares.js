import  ApiError  from "../utils/api-error.js";

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, "Access Denied");
    }
    next();
  };
};
