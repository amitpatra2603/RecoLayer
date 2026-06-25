import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  async create(ds: DataSource, data: Partial<User>): Promise<User> {
    const repo = ds.getRepository(User);
    const user = repo.create(data);
    return repo.save(user);
  }

  async findById(ds: DataSource, id: string): Promise<User | null> {
    return ds.getRepository(User).findOne({ where: { id } });
  }

  async findByEmail(ds: DataSource, email: string): Promise<User | null> {
    return ds
      .getRepository(User)
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }
}
