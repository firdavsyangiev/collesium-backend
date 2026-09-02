import jwt from "jsonwebtoken";
import { Member } from "../types/member";
import AppError from "../utils/app-error";

interface TokenPayload {
  _id: string;
}

class AuthService {
  private get secretToken(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new AppError(500, "JWT_SECRET is not configured");
    return secret;
  }

  public createToken(member: Member): string {
    return jwt.sign({ _id: member._id.toString() }, this.secretToken, {
      expiresIn: "24h",
    });
  }

  public checkAuth(token: string): TokenPayload {
    try {
      return jwt.verify(token, this.secretToken) as TokenPayload;
    } catch (_error) {
      throw new AppError(401, "Authentication token is invalid or expired");
    }
  }
}

export default AuthService;
