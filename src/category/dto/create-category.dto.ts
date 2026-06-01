import {
  IsString,
  IsEnum,
  IsOptional,
  MinLength,
  MaxLength,
} from 'class-validator';
import { CategoryStatus } from '../../enum/enum';

export class CreateCategoryDto {
  @IsString()
  @MinLength(2, { message: 'Tên danh mục phải có ít nhất 2 ký tự' })
  @MaxLength(100, { message: 'Tên danh mục không được quá 100 ký tự' })
  name!: string;

  @IsString()
  @MinLength(5, { message: 'Mô tả phải có ít nhất 5 ký tự' })
  @MaxLength(500, { message: 'Mô tả không được quá 500 ký tự' })
  description!: string;

  @IsOptional()
  @IsEnum(CategoryStatus)
  status?: CategoryStatus;
}
