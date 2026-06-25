import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { ApiKey } from './entities/api-key.entity';

@Injectable()
export class TenantService {
  async generateApiKey(ds: DataSource, name: string): Promise<ApiKey> {
    const key = `rl_${uuidv4().replace(/-/g, '')}`;
    const repo = ds.getRepository(ApiKey);
    const apiKey = repo.create({ key, name });
    return repo.save(apiKey);
  }

  async validateApiKey(ds: DataSource, key: string): Promise<ApiKey | null> {
    return ds.getRepository(ApiKey).findOne({ where: { key, isActive: true } });
  }

  async listApiKeys(ds: DataSource): Promise<ApiKey[]> {
    return ds.getRepository(ApiKey).find({ order: { createdAt: 'DESC' } });
  }

  async revokeApiKey(ds: DataSource, id: string): Promise<void> {
    await ds.getRepository(ApiKey).update(id, { isActive: false });
  }
}
