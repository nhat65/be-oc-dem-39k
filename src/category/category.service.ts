import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { Category, CategoryStatus } from './interfaces/category.interface';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  private readonly logger = new Logger(CategoryService.name);
  private readonly collectionName = 'categories';

  constructor(private firebaseService: FirebaseService) {}

  private getCollection() {
    return this.firebaseService.getFirestore().collection(this.collectionName);
  }

  // Kiểm tra tên danh mục đã tồn tại chưa
  private async isNameExists(
    name: string,
    excludeId?: string,
  ): Promise<boolean> {
    const snapshot = await this.getCollection().where('name', '==', name).get();

    if (excludeId) {
      return snapshot.docs.some((doc) => doc.id !== excludeId);
    }
    return !snapshot.empty;
  }

  // Tạo mới category
  async create(createDto: CreateCategoryDto): Promise<Category> {
    try {
      // Kiểm tra tên đã tồn tại
      if (await this.isNameExists(createDto.name)) {
        throw new ConflictException(
          `Danh mục với tên "${createDto.name}" đã tồn tại`,
        );
      }

      const now = new Date();
      const category: Omit<Category, 'id'> = {
        name: createDto.name,
        description: createDto.description,
        status: createDto.status || CategoryStatus.ACTIVE,
        createdAt: now,
        updatedAt: now,
      };

      const docRef = await this.getCollection().add(category);
      const newCategory = { id: docRef.id, ...category };

      this.logger.log(
        `Đã tạo danh mục: ${newCategory.name} (ID: ${docRef.id})`,
      );
      return newCategory;
    } catch (error) {
      this.logger.error('Không thể tạo danh mục', error);
      throw error;
    }
  }

  // Lấy category theo ID
  async findById(id: string): Promise<Category> {
    try {
      const doc = await this.getCollection().doc(id).get();
      if (!doc.exists) {
        throw new NotFoundException(`Không tìm thấy danh mục với ID: ${id}`);
      }
      return { id: doc.id, ...doc.data() } as Category;
    } catch (error) {
      this.logger.error(`Không thể tìm danh mục ${id}`, error);
      throw error;
    }
  }

  // Lấy tất cả categories (có filter)
  async findAll(filters?: {
    status?: CategoryStatus;
    search?: string;
  }): Promise<Category[]> {
    try {
      let query: any = this.getCollection();

      if (filters?.status) {
        query = query.where('status', '==', filters.status);
      }

      const snapshot = await query.get();
      let categories = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Category,
      );

      // Tìm kiếm theo tên hoặc mô tả
      if (filters?.search) {
        const searchLower = filters.search.toLowerCase();
        categories = categories.filter(
          (cat) =>
            cat.name.toLowerCase().includes(searchLower) ||
            cat.description.toLowerCase().includes(searchLower),
        );
      }

      // Sắp xếp theo tên alphabet
      categories.sort((a, b) => a.name.localeCompare(b.name));

      return categories;
    } catch (error) {
      this.logger.error('Không thể lấy danh sách danh mục', error);
      throw error;
    }
  }

  // Cập nhật category
  async update(id: string, updateDto: UpdateCategoryDto): Promise<Category> {
    try {
      const existing = await this.findById(id);

      // Kiểm tra tên nếu có thay đổi
      if (updateDto.name && updateDto.name !== existing.name) {
        if (await this.isNameExists(updateDto.name, id)) {
          throw new ConflictException(
            `Danh mục với tên "${updateDto.name}" đã tồn tại`,
          );
        }
      }

      const updateData = {
        ...updateDto,
        updatedAt: new Date(),
      };

      await this.getCollection().doc(id).update(updateData);
      this.logger.log(`Đã cập nhật danh mục: ${id}`);

      return this.findById(id);
    } catch (error) {
      this.logger.error(`Không thể cập nhật danh mục ${id}`, error);
      throw error;
    }
  }

  // Xóa category
  async delete(id: string): Promise<void> {
    try {
      const category = await this.findById(id);
      await this.getCollection().doc(id).delete();
      this.logger.log(`Đã xóa danh mục: ${category.name} (ID: ${id})`);
    } catch (error) {
      this.logger.error(`Không thể xóa danh mục ${id}`, error);
      throw error;
    }
  }

  // Thay đổi status
  async updateStatus(id: string, status: CategoryStatus): Promise<Category> {
    try {
      await this.getCollection().doc(id).update({
        status,
        updatedAt: new Date(),
      });
      this.logger.log(`Đã cập nhật trạng thái danh mục ${id} thành ${status}`);
      return this.findById(id);
    } catch (error) {
      this.logger.error(`Không thể cập nhật trạng thái danh mục ${id}`, error);
      throw error;
    }
  }

  // Lấy danh sách category theo status
  async findByStatus(status: CategoryStatus): Promise<Category[]> {
    return this.findAll({ status });
  }

  // Đếm số lượng category
  async countCategories(filters?: {
    status?: CategoryStatus;
  }): Promise<number> {
    const categories = await this.findAll(filters);
    return categories.length;
  }

  // Lấy tất cả category đang active
  async getActiveCategories(): Promise<Category[]> {
    return this.findAll({ status: CategoryStatus.ACTIVE });
  }

  // Tìm kiếm category theo tên
  async searchByName(keyword: string): Promise<Category[]> {
    return this.findAll({ search: keyword });
  }
}
