import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { AppOptions, ServiceAccount } from 'firebase-admin';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);
  private firestore!: admin.firestore.Firestore;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    try {
      const serviceAccountPath = this.configService.get<string>(
        'GOOGLE_APPLICATION_CREDENTIALS',
      )!;

      const serviceAccount = require(serviceAccountPath) as ServiceAccount;
      const appOptions: AppOptions = {
        credential: admin.credential.cert(serviceAccount),
        projectId: this.configService.get<string>('FIREBASE_PROJECT_ID'),
        databaseURL: this.configService.get<string>('FIREBASE_DATABASE_URL'),
      };

      // Khởi tạo app nếu chưa có
      if (!admin.apps.length) {
        admin.initializeApp(appOptions);
        this.logger.log('Firebase Admin SDK initialized successfully');
      }

      this.firestore = admin.firestore();
      // Tùy chỉnh settings cho Firestore
      this.firestore.settings({
        ignoreUndefinedProperties: true,
      });
    } catch (error) {
      this.logger.error('Failed to initialize Firebase Admin SDK', error);
      throw error;
    }
  }

  getFirestore(): admin.firestore.Firestore {
    return this.firestore;
  }

  getAuth(): admin.auth.Auth {
    return admin.auth();
  }

  async testConnection(): Promise<boolean> {
    try {
      const doc = await this.firestore
        .collection('_test')
        .doc('connection')
        .get();
      return true;
    } catch (error) {
      this.logger.error('Firestore connection test failed', error);
      return false;
    }
  }
}
