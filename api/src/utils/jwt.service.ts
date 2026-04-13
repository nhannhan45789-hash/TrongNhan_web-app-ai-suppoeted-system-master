import { Injectable } from "@nestjs/common";
import { JwtService as NestJwtService } from "@nestjs/jwt";
import { User } from "../user/user.entity";
import { Customer } from "../customer/customer.entity";
import { JwtPayload } from "../auth/interfaces/jwt-payload.interface";

@Injectable()
export class JwtService {
  constructor(private readonly jwtService: NestJwtService) {}

  generateToken(
    userOrCustomer: User | Customer,
    type: "user" | "customer",
  ): string {
    const payload: Omit<JwtPayload, "iat" | "exp"> = {
      sub: userOrCustomer.id,
      email: userOrCustomer.email,
      type,
      ...(type === "user" ? { role: (userOrCustomer as User).role } : {}),
    };

    return this.jwtService.sign(payload);
  }

  verifyToken(token: string): JwtPayload | null {
    try {
      return this.jwtService.verify<JwtPayload>(token);
    } catch {
      return null;
    }
  }

  decodeToken(token: string): JwtPayload | null {
    const decoded = this.jwtService.decode<JwtPayload>(token);
    return decoded || null;
  }
}
