import { UserRole } from "../../constants/user.constant";

/**
 * JWT Payload interface
 */
export interface JwtPayload {
  sub: number; // user id or customer id
  email: string;
  type: "user" | "customer";
  role?: UserRole; // only for user type
  iat?: number; // issued at
  exp?: number; // expiration
}

/**
 * User object in Request after JWT validation
 */
export interface RequestUser {
  id: number;
  email: string;
  type: "user" | "customer";
  role?: UserRole; // only for user type
}
