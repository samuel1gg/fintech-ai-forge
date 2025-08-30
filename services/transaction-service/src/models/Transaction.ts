// Transaction Service - Core financial transaction management
// This shows the transaction data models and business logic structure

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsString, IsNumber, IsOptional, IsEnum, IsUUID, Min, IsDateString } from 'class-validator';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer'
}

export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum RecurrenceType {
  NONE = 'none',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly'
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  @IsUUID()
  userId: string;

  @Column('uuid')
  @IsUUID()
  categoryId: string;

  @Column('uuid', { nullable: true })
  @IsOptional()
  @IsUUID()
  accountId?: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  @IsNumber()
  @Min(0)
  amount: number;

  @Column({ type: 'enum', enum: TransactionType })
  @IsEnum(TransactionType)
  type: TransactionType;

  @Column()
  @IsString()
  description: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  notes?: string;

  @Column({ type: 'enum', enum: TransactionStatus, default: TransactionStatus.COMPLETED })
  @IsEnum(TransactionStatus)
  status: TransactionStatus;

  @Column({ type: 'date' })
  @IsDateString()
  transactionDate: Date;

  @Column({ type: 'enum', enum: RecurrenceType, default: RecurrenceType.NONE })
  @IsEnum(RecurrenceType)
  recurrenceType: RecurrenceType;

  @Column('uuid', { nullable: true })
  @IsOptional()
  @IsUUID()
  parentRecurringId?: string; // For recurring transactions

  @Column({ type: 'jsonb', nullable: true })
  metadata?: {
    location?: {
      latitude: number;
      longitude: number;
      address: string;
    };
    merchant?: {
      name: string;
      category: string;
      mcc: string; // Merchant Category Code
    };
    receipt?: {
      imageUrl: string;
      ocrData: any;
    };
    tags: string[];
    importSource?: string;
    aiClassified?: boolean;
    confidence?: number;
  };

  @Column({ type: 'jsonb', nullable: true })
  splits?: {
    id: string;
    description: string;
    amount: number;
    categoryId: string;
  }[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations (would be properly defined with actual entities)
  // @ManyToOne(() => User, user => user.transactions)
  // @JoinColumn({ name: 'user_id' })
  // user: User;

  // @ManyToOne(() => Category, category => category.transactions)
  // @JoinColumn({ name: 'category_id' })
  // category: Category;

  // @ManyToOne(() => Account, account => account.transactions)
  // @JoinColumn({ name: 'account_id' })
  // account?: Account;
}

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  @IsUUID()
  userId: string;

  @Column()
  @IsString()
  name: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  color?: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  icon?: string;

  @Column('uuid', { nullable: true })
  @IsOptional()
  @IsUUID()
  parentId?: string; // For subcategories

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isDefault: boolean; // System-provided categories

  @Column({ type: 'jsonb', nullable: true })
  rules?: {
    keywords: string[];
    merchantPatterns: string[];
    amountRanges: {
      min?: number;
      max?: number;
    };
  };

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('budgets')
export class Budget {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  @IsUUID()
  userId: string;

  @Column('uuid')
  @IsUUID()
  categoryId: string;

  @Column()
  @IsString()
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  @IsNumber()
  @Min(0)
  amount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  spent: number;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ type: 'enum', enum: RecurrenceType, default: RecurrenceType.MONTHLY })
  period: RecurrenceType;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'jsonb', nullable: true })
  alerts?: {
    percentage: number;
    enabled: boolean;
    notified: boolean;
  }[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Computed properties
  get remaining(): number {
    return Math.max(0, this.amount - this.spent);
  }

  get percentageUsed(): number {
    return this.amount > 0 ? (this.spent / this.amount) * 100 : 0;
  }

  get isOverBudget(): boolean {
    return this.spent > this.amount;
  }
}

// DTOs
export class CreateTransactionDto {
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsEnum(TransactionType)
  type: TransactionType;

  @IsString()
  description: string;

  @IsUUID()
  categoryId: string;

  @IsOptional()
  @IsUUID()
  accountId?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  transactionDate?: string;

  @IsOptional()
  metadata?: Transaction['metadata'];

  @IsOptional()
  splits?: Transaction['splits'];
}

export class UpdateTransactionDto {
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  amount?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  transactionDate?: string;

  @IsOptional()
  metadata?: Partial<Transaction['metadata']>;
}

export class TransactionQueryDto {
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  minAmount?: number;

  @IsOptional()
  @IsNumber()
  maxAmount?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsNumber()
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  limit?: number = 50;
}

/**
 * Database Schema (PostgreSQL):
 * 
 * CREATE TABLE transactions (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   user_id UUID NOT NULL REFERENCES users(id),
 *   category_id UUID NOT NULL REFERENCES categories(id),
 *   account_id UUID REFERENCES accounts(id),
 *   amount DECIMAL(15,2) NOT NULL,
 *   type transaction_type_enum NOT NULL,
 *   description VARCHAR(255) NOT NULL,
 *   notes TEXT,
 *   status transaction_status_enum DEFAULT 'completed',
 *   transaction_date DATE NOT NULL,
 *   recurrence_type recurrence_type_enum DEFAULT 'none',
 *   parent_recurring_id UUID,
 *   metadata JSONB,
 *   splits JSONB,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * CREATE INDEX idx_transactions_user_id ON transactions(user_id);
 * CREATE INDEX idx_transactions_category_id ON transactions(category_id);
 * CREATE INDEX idx_transactions_date ON transactions(transaction_date);
 * CREATE INDEX idx_transactions_type ON transactions(type);
 * CREATE INDEX idx_transactions_amount ON transactions(amount);
 * CREATE INDEX idx_transactions_metadata_gin ON transactions USING gin(metadata);
 */