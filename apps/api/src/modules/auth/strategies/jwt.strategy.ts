import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

import { UserService } from '../../user/user.service';
import { TenantDatabaseManager } from '../../../database/tenant/tenant-db-manager.service';

export interface JwtPayload {
  sub: string;
  email: string;
  tenantSlug: string;
  tenantId: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    private readonly userService: UserService,
    private readonly tenantDbManager: TenantDatabaseManager,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('jwt.secret', 'dev-secret'),
    });
  }

  async validate(payload: JwtPayload) {
    const ds = await this.tenantDbManager.getDataSource(payload.tenantSlug);
    const user = await this.userService.findById(ds, payload.sub);
    if (!user) throw new UnauthorizedException();

    return {
      id: payload.sub,
      email: payload.email,
      tenantSlug: payload.tenantSlug,
      tenantId: payload.tenantId,
    };
  }
}
