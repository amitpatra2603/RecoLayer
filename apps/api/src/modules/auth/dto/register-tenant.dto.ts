import { IsEmail, IsString, MinLength, MaxLength, Matches, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterTenantDto {
  @ApiProperty({ example: 'Aura Collective', description: 'Your company or store name' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  companyName: string;

  @ApiProperty({
    example: 'aura',
    description: 'Subdomain slug — lowercase letters and numbers only, 3–30 characters',
  })
  @IsString()
  @Matches(/^[a-z0-9]{3,30}$/, {
    message: 'slug must be 3–30 lowercase letters and numbers only (no spaces, hyphens, or special characters)',
  })
  slug: string;

  @ApiProperty({ example: 'Amit Patra' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  ownerName: string;

  @ApiProperty({ example: 'amit@aura.com' })
  @IsEmail()
  ownerEmail: string;

  @ApiProperty({ example: '+919876543210', required: false })
  @IsString()
  @IsOptional()
  ownerMobile?: string;

  @ApiProperty({ example: 'SecurePassword123!' })
  @IsString()
  @MinLength(8)
  password: string;
}
