import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import type { AuthUser } from '../common/types/auth-user.interface';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import type { JwtPayload } from './strategies/jwt.strategy';

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Ya existe una cuenta con ese email');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });

    const user = this.usersService.toPublicUser(created);
    return this.signResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const found = await this.usersService.findByEmail(dto.email);
    if (!found) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    const isValid = await bcrypt.compare(dto.password, found.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    const user = this.usersService.toPublicUser(found);
    return this.signResponse(user);
  }

  private signResponse(user: AuthUser): AuthResponse {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    return {
      token: this.jwtService.sign(payload),
      user,
    };
  }
}
