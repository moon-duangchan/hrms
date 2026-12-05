import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuthDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  async register(dto: AuthDto) {
    if (await this.users.findByEmail(dto.email)) {
      throw new ConflictException('Email already exists');
    }
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.users.create(dto.email, hashed);
    return { id: user.id, email: user.email, role: user.role };
  }

  async login(dto: AuthDto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { sub: user.id, email: user.email, role: user.role };
    return { access_token: await this.jwt.signAsync(payload) };
  }
}