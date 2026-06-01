import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { Request } from 'express';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseAuthStrategy extends PassportStrategy(
  Strategy,
  'firebase-auth',
) {
  constructor() {
    super();
  }

  async validate(req: Request): Promise<any> {
    // Lấy token từ header Authorization
    let token = req.headers.authorization;

    if (!token) {
      throw new UnauthorizedException('Không tìm thấy token xác thực');
    }

    // Loại bỏ "Bearer " prefix
    if (token.startsWith('Bearer ')) {
      token = token.slice(7, token.length);
    }

    try {
      // Verify token với Firebase Admin SDK
      const decodedToken = await admin.auth().verifyIdToken(token);

      // Lấy thông tin user từ Firestore
      const userDoc = await admin
        .firestore()
        .collection('users')
        .doc(decodedToken.uid)
        .get();

      if (!userDoc.exists) {
        throw new UnauthorizedException(
          'Người dùng không tồn tại trong hệ thống',
        );
      }

      const userData = userDoc.data();

      // Kiểm tra tài khoản có bị khóa không
      if (userData?.disabled) {
        throw new UnauthorizedException('Tài khoản đã bị khóa');
      }

      // Kiểm tra role (nếu cần)
      //   const allowedRoles = ['Admin', 'Manager', 'Staff'];
      //   if (!allowedRoles.includes(userData?.role)) {
      //     throw new UnauthorizedException('Không có quyền truy cập');
      //   }

      // Trả về thông tin user để gắn vào request
      return {
        uid: decodedToken.uid,
        email: decodedToken.email,
        role: userData?.role,
        ...userData,
      };
    } catch (error) {
      console.error('Token verification failed:', error);
      throw new UnauthorizedException(
        'Token xác thực không hợp lệ hoặc đã hết hạn',
      );
    }
  }
}
