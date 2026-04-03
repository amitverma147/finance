import { db } from '../db.js';
import { users, records, activityLogs } from '../schema/index.js';
import { UserRole, UserStatus, RecordType, RecordCategory, ActivityAction } from '../../common/types/common.types.js';
import { PasswordUtil } from '../../common/utils/password.util.js';
import { logger } from '../../config/logger.js';

async function seed() {
  try {
    logger.info('🌱 Seeding database...');

    // Clear existing data (be careful in production!)
    logger.info('Clearing existing data...');
    await db.delete(activityLogs);
    await db.delete(records);
    await db.delete(users);

    // Create users
    logger.info('Creating users...');
    const hashedPassword = await PasswordUtil.hash('Password123!');

    const [admin, analyst, viewer] = await db
      .insert(users)
      .values([
        {
          email: 'admin@finance.com',
          password: hashedPassword,
          firstName: 'Admin',
          lastName: 'User',
          role: UserRole.ADMIN,
          status: UserStatus.ACTIVE,
        },
        {
          email: 'analyst@finance.com',
          password: hashedPassword,
          firstName: 'Analyst',
          lastName: 'User',
          role: UserRole.ANALYST,
          status: UserStatus.ACTIVE,
        },
        {
          email: 'viewer@finance.com',
          password: hashedPassword,
          firstName: 'Viewer',
          lastName: 'User',
          role: UserRole.VIEWER,
          status: UserStatus.ACTIVE,
        },
        {
          email: 'inactive@finance.com',
          password: hashedPassword,
          firstName: 'Inactive',
          lastName: 'User',
          role: UserRole.VIEWER,
          status: UserStatus.INACTIVE,
        },
      ])
      .returning();

    logger.info(`✅ Created ${4} users`);

    // Create financial records for admin
    logger.info('Creating financial records...');
    const recordsData = [
      // Income records
      {
        userId: admin.id,
        amount: '5000.00',
        type: RecordType.INCOME,
        category: RecordCategory.SALARY,
        date: new Date('2024-01-01'),
        description: 'Monthly Salary - January',
        notes: 'Regular monthly income',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '5000.00',
        type: RecordType.INCOME,
        category: RecordCategory.SALARY,
        date: new Date('2024-02-01'),
        description: 'Monthly Salary - February',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '1500.00',
        type: RecordType.INCOME,
        category: RecordCategory.FREELANCE,
        date: new Date('2024-01-15'),
        description: 'Freelance Project - Web Design',
        notes: 'Client: ABC Corp',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '500.00',
        type: RecordType.INCOME,
        category: RecordCategory.INVESTMENT,
        date: new Date('2024-02-10'),
        description: 'Dividend Payment',
        createdBy: admin.id,
      },

      // Expense records
      {
        userId: admin.id,
        amount: '1200.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.RENT,
        date: new Date('2024-01-05'),
        description: 'Monthly Rent - January',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '1200.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.RENT,
        date: new Date('2024-02-05'),
        description: 'Monthly Rent - February',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '350.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.FOOD,
        date: new Date('2024-01-10'),
        description: 'Groceries',
        notes: 'Weekly shopping',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '150.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.UTILITIES,
        date: new Date('2024-01-08'),
        description: 'Electricity Bill',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '80.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.TRANSPORTATION,
        date: new Date('2024-01-12'),
        description: 'Monthly Bus Pass',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '120.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.ENTERTAINMENT,
        date: new Date('2024-01-20'),
        description: 'Movie tickets and dinner',
        createdBy: admin.id,
      },
      {
        userId: admin.id,
        amount: '200.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.HEALTHCARE,
        date: new Date('2024-02-15'),
        description: 'Medical checkup',
        createdBy: admin.id,
      },

      // Analyst records
      {
        userId: analyst.id,
        amount: '4000.00',
        type: RecordType.INCOME,
        category: RecordCategory.SALARY,
        date: new Date('2024-01-01'),
        description: 'Monthly Salary',
        createdBy: analyst.id,
      },
      {
        userId: analyst.id,
        amount: '1000.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.RENT,
        date: new Date('2024-01-05'),
        description: 'Rent Payment',
        createdBy: analyst.id,
      },

      // Viewer records
      {
        userId: viewer.id,
        amount: '3000.00',
        type: RecordType.INCOME,
        category: RecordCategory.SALARY,
        date: new Date('2024-01-01'),
        description: 'Monthly Salary',
        createdBy: viewer.id,
      },
      {
        userId: viewer.id,
        amount: '800.00',
        type: RecordType.EXPENSE,
        category: RecordCategory.RENT,
        date: new Date('2024-01-05'),
        description: 'Rent Payment',
        createdBy: viewer.id,
      },
    ];

    await db.insert(records).values(recordsData);
    logger.info(`✅ Created ${recordsData.length} financial records`);

    // Create activity logs
    logger.info('Creating activity logs...');
    const activityLogsData = [
      {
        userId: admin.id,
        action: ActivityAction.CREATE,
        entityType: 'record',
        description: 'Created salary record',
        ipAddress: '127.0.0.1',
      },
      {
        userId: analyst.id,
        action: ActivityAction.VIEW,
        entityType: 'dashboard',
        description: 'Viewed dashboard',
        ipAddress: '127.0.0.1',
      },
      {
        userId: viewer.id,
        action: ActivityAction.VIEW,
        entityType: 'record',
        description: 'Viewed financial records',
        ipAddress: '127.0.0.1',
      },
    ];

    await db.insert(activityLogs).values(activityLogsData);
    logger.info(`✅ Created ${activityLogsData.length} activity logs`);

    logger.info('✅ Database seeded successfully!');
    logger.info('\n📧 Test Credentials:');
    logger.info('  Admin:   admin@finance.com / Password123!');
    logger.info('  Analyst: analyst@finance.com / Password123!');
    logger.info('  Viewer:  viewer@finance.com / Password123!');

    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();