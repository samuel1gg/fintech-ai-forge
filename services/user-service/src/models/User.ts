// User Service - User management and authentication
// This shows the backend data models and service structure

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  PREMIUM = 'premium'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @IsEmail()
  email: string;

  @Column()
  @IsString()
  @MinLength(8)
  password: string; // Will be hashed

  @Column()
  @IsString()
  firstName: string;

  @Column()
  @IsString()
  lastName: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  @IsEnum(UserRole)
  role: UserRole;

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.ACTIVE })
  @IsEnum(UserStatus)
  status: UserStatus;

  @Column({ nullable: true })
  @IsOptional()
  lastLoginAt?: Date;

  @Column({ nullable: true })
  @IsOptional()
  emailVerifiedAt?: Date;

  @Column({ nullable: true })
  @IsOptional()
  phoneNumber?: string;

  @Column({ type: 'jsonb', nullable: true })
  preferences?: {
    currency: string;
    timezone: string;
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    theme: 'light' | 'dark' | 'system';
    language: string;
  };

  @Column({ type: 'jsonb', nullable: true })
  metadata?: {
    signupSource: string;
    referralCode?: string;
    onboardingCompleted: boolean;
    twoFactorEnabled: boolean;
  };

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations (these would be in separate files in real implementation)
  // @OneToMany(() => Transaction, transaction => transaction.user)
  // transactions: Transaction[];

  // @OneToMany(() => Budget, budget => budget.user)
  // budgets: Budget[];

  // @OneToMany(() => Category, category => category.user)
  // categories: Category[];

  // Virtual properties
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get isEmailVerified(): boolean {
    return !!this.emailVerifiedAt;
  }

  get isPremium(): boolean {
    return this.role === UserRole.PREMIUM || this.role === UserRole.ADMIN;
  }
}

// DTOs (Data Transfer Objects)
export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  preferences?: Partial<User['preferences']>;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

export class UserResponseDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  status: UserStatus;
  isEmailVerified: boolean;
  isPremium: boolean;
  lastLoginAt?: Date;
  preferences?: User['preferences'];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Database Schema (PostgreSQL):
 * 
 * CREATE TABLE users (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   email VARCHAR(255) UNIQUE NOT NULL,
 *   password VARCHAR(255) NOT NULL,
 *   first_name VARCHAR(100) NOT NULL,
 *   last_name VARCHAR(100) NOT NULL,
 *   avatar_url VARCHAR(500),
 *   role user_role_enum DEFAULT 'user',
 *   status user_status_enum DEFAULT 'active',
 *   last_login_at TIMESTAMP,
 *   email_verified_at TIMESTAMP,
 *   phone_number VARCHAR(20),
 *   preferences JSONB,
 *   metadata JSONB,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * CREATE INDEX idx_users_email ON users(email);
 * CREATE INDEX idx_users_role ON users(role);
 * CREATE INDEX idx_users_status ON users(status);
 */