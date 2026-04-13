import { Controller, Post, Body } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterCustomerDto } from "./dto/register-customer.dto";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @ApiOperation({ summary: "User login (Admin/Staff)" })
  @ApiResponse({
    status: 200,
    description: "Returns JWT token and user information",
  })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post("customer/login")
  @ApiOperation({ summary: "Customer login" })
  @ApiResponse({
    status: 200,
    description: "Returns JWT token and customer information",
  })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  async customerLogin(@Body() loginDto: LoginDto) {
    return this.authService.customerLogin(loginDto);
  }

  @Post("customer/register")
  @ApiOperation({ summary: "Customer registration" })
  @ApiResponse({
    status: 201,
    description:
      "Customer successfully registered. Returns JWT token and customer information",
  })
  @ApiResponse({ status: 409, description: "Email or phone already exists" })
  @ApiResponse({ status: 400, description: "Invalid input" })
  async registerCustomer(@Body() registerDto: RegisterCustomerDto) {
    return this.authService.registerCustomer(registerDto);
  }
}
