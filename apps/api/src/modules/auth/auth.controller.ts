import { Controller, Post, Body, HttpCode, HttpStatus, Version, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { Request } from 'express';

import { AuthService } from './auth.service';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { LoginDto } from './dto/login.dto';
import { TenantRequest } from '../../common/middleware/tenant-context.middleware';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Version('1')
  @ApiOperation({
    summary: 'Register a new tenant',
    description: 'Creates a tenant workspace, provisions an isolated database, and sends a welcome email with the login URL.',
  })
  @ApiResponse({
    status: 201,
    description: 'Tenant created — login URL returned and emailed to owner',
    schema: {
      properties: {
        message: { type: 'string' },
        loginUrl: { type: 'string', example: 'https://aura.recolayer.app/login' },
      },
    },
  })
  @ApiResponse({ status: 409, description: 'Slug or email already taken' })
  register(@Body() dto: RegisterTenantDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @Version('1')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login via tenant subdomain',
    description: 'Must be called from the tenant subdomain (e.g. aura.recolayer.app). In dev, pass `X-Tenant-Slug` header or `?tenant=` query param.',
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    schema: {
      properties: {
        accessToken: { type: 'string' },
        refreshToken: { type: 'string' },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials or tenant inactive' })
  @ApiResponse({ status: 400, description: 'No tenant context — use your subdomain URL' })
  login(@Body() dto: LoginDto, @Req() req: Request) {
    const tenantSlug = (req as TenantRequest).tenantSlug;
    return this.authService.login(dto, tenantSlug);
  }

  @Post('refresh')
  @Version('1')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiBody({ schema: { properties: { refreshToken: { type: 'string' } }, required: ['refreshToken'] } })
  @ApiResponse({ status: 200, description: 'New tokens issued' })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refresh(refreshToken);
  }
}
