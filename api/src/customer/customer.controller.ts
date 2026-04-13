import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  UseGuards,
} from "@nestjs/common";
import { CustomerService } from "./customer.service";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto } from "./dto/update-customer.dto";
import { FilterCustomerDto } from "./dto/filter-customer.dto";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { Customer } from "./customer.entity";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "../constants/user.constant";

@ApiTags("customers")
@Controller("customers")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Create a new customer (Admin only)" })
  @ApiResponse({
    status: 201,
    description: "Customer successfully created.",
    type: Customer,
  })
  @ApiResponse({ status: 400, description: "Invalid input." })
  @ApiResponse({ status: 409, description: "Email or phone already exists." })
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customerService.create(createCustomerDto);
  }

  @Get()
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Get all customers with filters (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "Return all customers.",
    type: [Customer],
  })
  findAll(@Query() filterDto: FilterCustomerDto) {
    return this.customerService.findAll(filterDto);
  }

  @Get(":id")
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Get a customer by id (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "Return the customer.",
    type: Customer,
  })
  @ApiResponse({ status: 404, description: "Customer not found." })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.customerService.findOne(id);
  }

  @Patch(":id")
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Update a customer (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "Customer successfully updated.",
    type: Customer,
  })
  @ApiResponse({ status: 404, description: "Customer not found." })
  @ApiResponse({ status: 400, description: "Invalid input." })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    return this.customerService.update(id, updateCustomerDto);
  }

  @Delete(":id")
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Delete a customer (Admin only)" })
  @ApiResponse({ status: 200, description: "Customer successfully deleted." })
  @ApiResponse({ status: 404, description: "Customer not found." })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.customerService.remove(id);
  }
}
