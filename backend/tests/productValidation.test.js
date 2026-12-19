const { productSchema } = require('../src/validators/productSchema');

describe('productSchema validation (Positive, Negative, Boundary - AAA)', () => {
    test('TC-01 Positive: accepts valid product payload', () => {
        // Arrange
        const payload = {
            name: 'Раф лавандовий',
            price: 95.0,
            imageUrl: 'https://example.com/raf.jpg',
            isAvailable: true,
        };

        // Act
        const { error, value } = productSchema.validate(payload);

        // Assert
        expect(error).toBeUndefined();
        expect(value.name).toBe('Раф лавандовий');
        expect(value.price).toBe(95);
    });

    test('TC-02 Negative: rejects empty name and missing price', () => {
        // Arrange
        const payload = { name: '', price: undefined };

        // Act
        const { error } = productSchema.validate(payload);

        // Assert
        expect(error).toBeDefined();
        expect(error.details[0].message).toContain('"name"');
    });

    test('TC-03 Boundary (upper valid): accepts name with exactly 100 characters and price 0.01', () => {
        // Arrange
        const payload = {
            name: 'А'.repeat(100),
            price: 0.01,
        };

        // Act
        const { error } = productSchema.validate(payload);

        // Assert
        expect(error).toBeUndefined();
    });

    test('TC-03 Boundary (upper invalid): rejects name longer than 100 characters', () => {
        // Arrange
        const payload = {
            name: 'А'.repeat(101),
            price: 65,
        };

        // Act
        const { error } = productSchema.validate(payload);

        // Assert
        expect(error).toBeDefined();
        expect(error.details[0].message).toContain('100');
    });

    test('TC-03 Boundary (lower price): rejects zero or negative price', () => {
        // Arrange
        const payload = { name: 'Американо', price: 0 };

        // Act
        const { error } = productSchema.validate(payload);

        // Assert
        expect(error).toBeDefined();
        expect(error.details[0].message).toContain('positive');
    });
});
