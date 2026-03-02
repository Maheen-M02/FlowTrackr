import { BaseRepository } from '../base.repository';
import { ISupabaseClient } from '../../config/supabase';
import { AppError } from '../../utils/AppError';

/**
 * Test entity interface
 */
interface TestEntity {
  id: string;
  name: string;
  email: string;
  created_at: Date;
}

/**
 * Concrete implementation of BaseRepository for testing
 */
class TestRepository extends BaseRepository<TestEntity> {
  constructor(client: ISupabaseClient) {
    super(client, 'test_table');
  }

  // Expose protected methods for testing
  public async testExecuteQuery<R>(sql: string, params?: any[]): Promise<R[]> {
    return this.executeQuery<R>(sql, params);
  }

  public async testExecuteQueryOne<R>(sql: string, params?: any[]): Promise<R | null> {
    return this.executeQueryOne<R>(sql, params);
  }
}

/**
 * Mock Supabase client
 */
const createMockClient = (): jest.Mocked<ISupabaseClient> => ({
  query: jest.fn(),
  queryOne: jest.fn(),
  execute: jest.fn(),
  transaction: jest.fn(),
  rpc: jest.fn(),
  getClient: jest.fn(),
  verifyToken: jest.fn(),
});

describe('BaseRepository', () => {
  let mockClient: jest.Mocked<ISupabaseClient>;
  let repository: TestRepository;

  beforeEach(() => {
    mockClient = createMockClient();
    repository = new TestRepository(mockClient);
  });

  describe('findById', () => {
    it('should find a record by ID using parameterized query', async () => {
      const mockEntity: TestEntity = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        created_at: new Date(),
      };

      mockClient.queryOne.mockResolvedValue(mockEntity);

      const result = await repository.findById('123');

      expect(result).toEqual(mockEntity);
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE id = $1 LIMIT 1',
        ['123']
      );
    });

    it('should return null when record not found', async () => {
      mockClient.queryOne.mockResolvedValue(null);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should use custom ID column when provided', async () => {
      const mockEntity: TestEntity = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        created_at: new Date(),
      };

      mockClient.queryOne.mockResolvedValue(mockEntity);

      await repository.findById('test@example.com', 'email');

      expect(mockClient.queryOne).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE email = $1 LIMIT 1',
        ['test@example.com']
      );
    });
  });

  describe('findAll', () => {
    it('should find all records without conditions', async () => {
      const mockEntities: TestEntity[] = [
        { id: '1', name: 'User 1', email: 'user1@example.com', created_at: new Date() },
        { id: '2', name: 'User 2', email: 'user2@example.com', created_at: new Date() },
      ];

      mockClient.query.mockResolvedValue(mockEntities);

      const result = await repository.findAll();

      expect(result).toEqual(mockEntities);
      expect(mockClient.query).toHaveBeenCalledWith('SELECT * FROM test_table', []);
    });

    it('should find records with WHERE clause using parameterized query', async () => {
      const mockEntities: TestEntity[] = [
        { id: '1', name: 'Test User', email: 'test@example.com', created_at: new Date() },
      ];

      mockClient.query.mockResolvedValue(mockEntities);

      const result = await repository.findAll('name = $1', ['Test User']);

      expect(result).toEqual(mockEntities);
      expect(mockClient.query).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE name = $1',
        ['Test User']
      );
    });

    it('should apply ORDER BY clause', async () => {
      mockClient.query.mockResolvedValue([]);

      await repository.findAll(undefined, undefined, 'created_at DESC');

      expect(mockClient.query).toHaveBeenCalledWith(
        'SELECT * FROM test_table ORDER BY created_at DESC',
        []
      );
    });

    it('should apply LIMIT clause', async () => {
      mockClient.query.mockResolvedValue([]);

      await repository.findAll(undefined, undefined, undefined, 10);

      expect(mockClient.query).toHaveBeenCalledWith(
        'SELECT * FROM test_table LIMIT 10',
        []
      );
    });

    it('should combine WHERE, ORDER BY, and LIMIT', async () => {
      mockClient.query.mockResolvedValue([]);

      await repository.findAll('email LIKE $1', ['%@example.com'], 'name ASC', 5);

      expect(mockClient.query).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE email LIKE $1 ORDER BY name ASC LIMIT 5',
        ['%@example.com']
      );
    });
  });

  describe('findOne', () => {
    it('should find one record with WHERE clause using parameterized query', async () => {
      const mockEntity: TestEntity = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        created_at: new Date(),
      };

      mockClient.queryOne.mockResolvedValue(mockEntity);

      const result = await repository.findOne('email = $1', ['test@example.com']);

      expect(result).toEqual(mockEntity);
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE email = $1 LIMIT 1',
        ['test@example.com']
      );
    });

    it('should return null when no record matches', async () => {
      mockClient.queryOne.mockResolvedValue(null);

      const result = await repository.findOne('email = $1', ['nonexistent@example.com']);

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new record using parameterized query', async () => {
      const newEntity = {
        name: 'New User',
        email: 'new@example.com',
      };

      const createdEntity: TestEntity = {
        id: '123',
        ...newEntity,
        created_at: new Date(),
      };

      mockClient.queryOne.mockResolvedValue(createdEntity);

      const result = await repository.create(newEntity);

      expect(result).toEqual(createdEntity);
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO test_table'),
        ['New User', 'new@example.com']
      );
    });

    it('should throw error when creation fails', async () => {
      mockClient.queryOne.mockResolvedValue(null);

      await expect(repository.create({ name: 'Test' })).rejects.toThrow(AppError);
    });
  });

  describe('update', () => {
    it('should update a record by ID using parameterized query', async () => {
      const updateData = {
        name: 'Updated Name',
        email: 'updated@example.com',
      };

      const updatedEntity: TestEntity = {
        id: '123',
        ...updateData,
        created_at: new Date(),
      };

      mockClient.queryOne.mockResolvedValue(updatedEntity);

      const result = await repository.update('123', updateData);

      expect(result).toEqual(updatedEntity);
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE test_table'),
        ['Updated Name', 'updated@example.com', '123']
      );
    });

    it('should throw error when no data provided', async () => {
      await expect(repository.update('123', {})).rejects.toThrow(AppError);
    });

    it('should throw error when record not found', async () => {
      mockClient.queryOne.mockResolvedValue(null);

      await expect(repository.update('123', { name: 'Test' })).rejects.toThrow(AppError);
    });

    it('should use custom ID column when provided', async () => {
      const updatedEntity: TestEntity = {
        id: '123',
        name: 'Updated',
        email: 'test@example.com',
        created_at: new Date(),
      };

      mockClient.queryOne.mockResolvedValue(updatedEntity);

      await repository.update('test@example.com', { name: 'Updated' }, 'email');

      expect(mockClient.queryOne).toHaveBeenCalledWith(
        expect.stringContaining('WHERE email = $2'),
        ['Updated', 'test@example.com']
      );
    });
  });

  describe('delete', () => {
    it('should delete a record by ID using parameterized query', async () => {
      mockClient.execute.mockResolvedValue(undefined);

      await repository.delete('123');

      expect(mockClient.execute).toHaveBeenCalledWith(
        'DELETE FROM test_table WHERE id = $1',
        ['123']
      );
    });

    it('should use custom ID column when provided', async () => {
      mockClient.execute.mockResolvedValue(undefined);

      await repository.delete('test@example.com', 'email');

      expect(mockClient.execute).toHaveBeenCalledWith(
        'DELETE FROM test_table WHERE email = $1',
        ['test@example.com']
      );
    });
  });

  describe('count', () => {
    it('should count all records', async () => {
      mockClient.queryOne.mockResolvedValue({ count: 42 });

      const result = await repository.count();

      expect(result).toBe(42);
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        'SELECT COUNT(*) as count FROM test_table',
        []
      );
    });

    it('should count records with WHERE clause using parameterized query', async () => {
      mockClient.queryOne.mockResolvedValue({ count: 5 });

      const result = await repository.count('email LIKE $1', ['%@example.com']);

      expect(result).toBe(5);
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        'SELECT COUNT(*) as count FROM test_table WHERE email LIKE $1',
        ['%@example.com']
      );
    });

    it('should return 0 when count result is null', async () => {
      mockClient.queryOne.mockResolvedValue(null);

      const result = await repository.count();

      expect(result).toBe(0);
    });
  });

  describe('exists', () => {
    it('should return true when record exists', async () => {
      mockClient.queryOne.mockResolvedValue({ count: 1 });

      const result = await repository.exists('email = $1', ['test@example.com']);

      expect(result).toBe(true);
    });

    it('should return false when record does not exist', async () => {
      mockClient.queryOne.mockResolvedValue({ count: 0 });

      const result = await repository.exists('email = $1', ['nonexistent@example.com']);

      expect(result).toBe(false);
    });
  });

  describe('executeQuery', () => {
    it('should execute custom query with parameterized values', async () => {
      const mockResults = [{ id: '1', value: 'test' }];
      mockClient.query.mockResolvedValue(mockResults);

      const result = await repository.testExecuteQuery(
        'SELECT * FROM custom_table WHERE id = $1',
        ['1']
      );

      expect(result).toEqual(mockResults);
      expect(mockClient.query).toHaveBeenCalledWith(
        'SELECT * FROM custom_table WHERE id = $1',
        ['1']
      );
    });
  });

  describe('executeQueryOne', () => {
    it('should execute custom query returning single result', async () => {
      const mockResult = { id: '1', value: 'test' };
      mockClient.queryOne.mockResolvedValue(mockResult);

      const result = await repository.testExecuteQueryOne(
        'SELECT * FROM custom_table WHERE id = $1',
        ['1']
      );

      expect(result).toEqual(mockResult);
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        'SELECT * FROM custom_table WHERE id = $1',
        ['1']
      );
    });
  });

  describe('SQL Injection Prevention', () => {
    it('should use parameterized queries for findById', async () => {
      const maliciousId = "'; DROP TABLE test_table; --";
      mockClient.queryOne.mockResolvedValue(null);

      await repository.findById(maliciousId);

      // Verify parameterized query is used (value passed as parameter, not concatenated)
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE id = $1 LIMIT 1',
        [maliciousId]
      );
    });

    it('should use parameterized queries for findOne', async () => {
      const maliciousEmail = "test@example.com' OR '1'='1";
      mockClient.queryOne.mockResolvedValue(null);

      await repository.findOne('email = $1', [maliciousEmail]);

      expect(mockClient.queryOne).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE email = $1 LIMIT 1',
        [maliciousEmail]
      );
    });

    it('should use parameterized queries for create', async () => {
      const maliciousData = {
        name: "'; DROP TABLE test_table; --",
        email: "test@example.com",
      };

      mockClient.queryOne.mockResolvedValue({
        id: '123',
        ...maliciousData,
        created_at: new Date(),
      });

      await repository.create(maliciousData);

      // Verify values are passed as parameters
      const call = mockClient.queryOne.mock.calls[0];
      expect(call[1]).toEqual([maliciousData.name, maliciousData.email]);
    });

    it('should use parameterized queries for update', async () => {
      const maliciousData = {
        name: "'; DROP TABLE test_table; --",
      };

      mockClient.queryOne.mockResolvedValue({
        id: '123',
        name: maliciousData.name,
        email: 'test@example.com',
        created_at: new Date(),
      });

      await repository.update('123', maliciousData);

      // Verify values are passed as parameters
      const call = mockClient.queryOne.mock.calls[0];
      expect(call[1]).toEqual([maliciousData.name, '123']);
    });

    it('should use parameterized queries for delete', async () => {
      const maliciousId = "'; DROP TABLE test_table; --";
      mockClient.execute.mockResolvedValue(undefined);

      await repository.delete(maliciousId);

      expect(mockClient.execute).toHaveBeenCalledWith(
        'DELETE FROM test_table WHERE id = $1',
        [maliciousId]
      );
    });
  });
});
