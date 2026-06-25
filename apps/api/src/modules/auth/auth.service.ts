import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';

import { UserService } from '../user/user.service';
import { EmailService } from '../email/email.service';
import { PlatformTenantService } from '../../database/platform/platform-tenant.service';
import { TenantDatabaseManager } from '../../database/tenant/tenant-db-manager.service';
import { TenantStatus } from '../../database/platform/entities/tenant.entity';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole } from '../user/entities/user.entity';
import { DataSource } from 'typeorm';

const RESERVED_SLUGS = new Set([
  'www', 'api', 'app', 'admin', 'mail', 'smtp', 'dashboard',
  'billing', 'status', 'recolayer', 'auth', 'static', 'assets',
  'login', 'register', 'support', 'help', 'docs',
]);

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userService: UserService,
    private readonly emailService: EmailService,
    private readonly platformTenantService: PlatformTenantService,
    private readonly tenantDbManager: TenantDatabaseManager,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterTenantDto) {
    if (RESERVED_SLUGS.has(dto.slug)) {
      throw new ConflictException(`"${dto.slug}" is a reserved subdomain`);
    }

    if (await this.platformTenantService.isSlugTaken(dto.slug)) {
      throw new ConflictException('Subdomain already taken — please choose another');
    }

    if (await this.platformTenantService.isEmailTaken(dto.ownerEmail)) {
      throw new ConflictException('An account with this email already exists');
    }

    const tenant = await this.platformTenantService.create({
      slug: dto.slug,
      companyName: dto.companyName,
      ownerName: dto.ownerName,
      ownerEmail: dto.ownerEmail,
      ownerMobile: dto.ownerMobile,
    });

    try {
      const { dbConfig } = await this.tenantDbManager.provision(dto.slug);
      await this.platformTenantService.saveTenantDatabase(tenant.id, dbConfig);

      const ds: DataSource = await this.tenantDbManager.getDataSource(dto.slug);
      const passwordHash = await bcrypt.hash(dto.password, 12);
      await this.userService.create(ds, {
        name: dto.ownerName,
        email: dto.ownerEmail,
        mobile: dto.ownerMobile,
        password: passwordHash,
        role: UserRole.ADMIN,
      });

      await this.platformTenantService.activate(tenant.id);

      const appDomain = this.config.get<string>('appDomain', 'recolayer.app');
      const isDev = this.config.get<string>('nodeEnv') === 'development';
      const scheme = isDev ? 'http' : 'https';
      const portSuffix = isDev ? ':3000' : '';
      const loginUrl = `${scheme}://${dto.slug}.${appDomain}${portSuffix}/login`;

      await this.emailService.sendWelcomeEmail({
        to: dto.ownerEmail,
        name: dto.ownerName,
        companyName: dto.companyName,
        loginUrl,
      });

      return {
        message: 'Account created successfully. Check your email for the login link.',
        loginUrl,
      };
    } catch (err) {
      this.logger.error(`Provisioning failed for slug "${dto.slug}", rolling back`, err);
      await this.platformTenantService.delete(tenant.id).catch(() => null);
      throw new InternalServerErrorException('Failed to provision tenant. Please try again.');
    }
  }

  async login(dto: LoginDto, tenantSlug: string) {
    if (!tenantSlug) {
      throw new BadRequestException('Login must be done via your tenant subdomain URL');
    }

    const tenant = await this.platformTenantService.findBySlugOrFail(tenantSlug);

    if (tenant.status !== TenantStatus.ACTIVE) {
      throw new UnauthorizedException('Your account is not yet active');
    }

    const ds = await this.tenantDbManager.getDataSource(tenantSlug);
    const user = await this.userService.findByEmail(ds, dto.email);

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const tokens = this.signTokens(user.id, user.email, tenantSlug, tenant.id);
    return {
      ...tokens,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      return this.signTokens(payload.sub, payload.email, payload.tenantSlug, payload.tenantId);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private signTokens(userId: string, email: string, tenantSlug: string, tenantId: string) {
    const payload = { sub: userId, email, tenantSlug, tenantId };
    return {
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, { expiresIn: '30d' }),
    };
  }
}
