import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from "@nestjs/common";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { User } from "./user.entity";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "../constants/user.constant";

@ApiTags("users")
@Controller("users")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Create a new user (Admin only)" })
  @ApiResponse({
    status: 201,
    description: "User successfully created.",
    type: User,
  })
  @ApiResponse({ status: 400, description: "Invalid input or role." })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Get all users (Admin only)" })
  @ApiResponse({ status: 200, description: "Return all users.", type: [User] })
  findAll() {
    return this.userService.findAll();
  }

  @Get(":id")
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Get a user by id (Admin only)" })
  @ApiResponse({ status: 200, description: "Return the user.", type: User })
  @ApiResponse({ status: 404, description: "User not found." })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Patch(":id")
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Update a user (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "User successfully updated.",
    type: User,
  })
  @ApiResponse({ status: 404, description: "User not found." })
  @ApiResponse({ status: 400, description: "Invalid input or role." })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(":id")
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Delete a user (Admin only)" })
  @ApiResponse({ status: 200, description: "User successfully deleted." })
  @ApiResponse({ status: 404, description: "User not found." })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }
}
