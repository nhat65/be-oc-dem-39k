import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { FirebaseAuthStrategy } from './firebase-auth.strategy';
import { AuthService } from './auth.service';

@Module({
  imports: [PassportModule],
  providers: [FirebaseAuthStrategy, AuthService],
  exports: [AuthService],
})
export class AuthModule {}
