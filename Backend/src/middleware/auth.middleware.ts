import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

//  Extend Express's default Request type to include authenticated user details
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

// Shape of the decoded JWT payload
interface jwtPayload {
  userId: string;
}

// Middleware to verify JWT tokens from the Authorization header
// and attach the authenticated user to the request object.
const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    // Ensure the Authorization header exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token missing",
      });
    }
    //  Extract the token string after "Bearer "
    const token = authHeader.split(" ")[1];

    //  Verify the token's signature and expiration
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string,
    ) as jwtPayload;

    //  Fetch the user from the database, excluding the password hash
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }
    //  Attach user info to the request object for downstream route handlers
    req.user = {
      id: user._id.toString(),
      email: user.email,
    };

    // Pass control to the next middleware or route handler
    next();
  } catch (error) {
    // Fixed: Handle invalid/expired tokens so the request doesn't hang
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default authMiddleware;
