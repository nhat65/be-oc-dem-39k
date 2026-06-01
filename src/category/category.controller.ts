import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryStatus } from '../enum/enum';
import { FirebaseAuthGuard } from '../auth/auth.guard';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  // Tạo mới category
  @Post()
  @UseGuards(FirebaseAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createDto: CreateCategoryDto) {
    return this.categoryService.create(createDto);
  }

  // Lấy tất cả categories
  @Get()
  async findAll(
    @Query('status') status?: CategoryStatus,
    @Query('search') search?: string,
  ) {
    return this.categoryService.findAll({ status, search });
  }

  // Lấy category đang active
  @Get('active')
  async getActive() {
    return this.categoryService.getActiveCategories();
  }

  // Lấy category theo ID
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.categoryService.findById(id);
  }

  // Cập nhật category
  @Put(':id')
  async update(@Param('id') id: string, @Body() updateDto: UpdateCategoryDto) {
    return this.categoryService.update(id, updateDto);
  }

  // Cập nhật trạng thái
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: CategoryStatus,
  ) {
    return this.categoryService.updateStatus(id, status);
  }

  // Xóa category
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    return this.categoryService.delete(id);
  }

  // Tìm kiếm category
  @Get('search/:keyword')
  async search(@Param('keyword') keyword: string) {
    return this.categoryService.searchByName(keyword);
  }

  // Lấy danh sách theo status
  @Get('status/:status')
  async findByStatus(@Param('status') status: CategoryStatus) {
    return this.categoryService.findByStatus(status);
  }

  // Đếm số lượng
  @Get('stats/count')
  async getCount(@Query('status') status?: CategoryStatus) {
    const count = await this.categoryService.countCategories({ status });
    return { count };
  }
}
