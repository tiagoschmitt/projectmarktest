import { TopicVersion } from '../../../domain/value-objects/topic-version.value-object';

describe('TopicVersion Value Object', () => {
  describe('constructor', () => {
    it('should create version with valid value', () => {
      const version = new TopicVersion(1);
      expect(version.value).toBe(1);
    });

    it('should throw error for value less than 1', () => {
      expect(() => {
        new TopicVersion(0);
      }).toThrow('Topic version must be greater than 0');

      expect(() => {
        new TopicVersion(-1);
      }).toThrow('Topic version must be greater than 0');
    });
  });

  describe('increment', () => {
    it('should return new version with incremented value', () => {
      const version = new TopicVersion(1);
      const incremented = version.increment();

      expect(incremented.value).toBe(2);
      expect(version.value).toBe(1); // Original unchanged
    });

    it('should work with multiple increments', () => {
      const version = new TopicVersion(5);
      const incremented = version.increment().increment().increment();

      expect(incremented.value).toBe(8);
    });
  });

  describe('equals', () => {
    it('should return true for same version values', () => {
      const version1 = new TopicVersion(3);
      const version2 = new TopicVersion(3);

      expect(version1.equals(version2)).toBe(true);
    });

    it('should return false for different version values', () => {
      const version1 = new TopicVersion(3);
      const version2 = new TopicVersion(4);

      expect(version1.equals(version2)).toBe(false);
    });
  });

  describe('isGreaterThan', () => {
    it('should return true when version is greater', () => {
      const version1 = new TopicVersion(5);
      const version2 = new TopicVersion(3);

      expect(version1.isGreaterThan(version2)).toBe(true);
    });

    it('should return false when version is less or equal', () => {
      const version1 = new TopicVersion(3);
      const version2 = new TopicVersion(5);
      const version3 = new TopicVersion(3);

      expect(version1.isGreaterThan(version2)).toBe(false);
      expect(version1.isGreaterThan(version3)).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return formatted version string', () => {
      const version = new TopicVersion(42);
      expect(version.toString()).toBe('v42');
    });
  });
});