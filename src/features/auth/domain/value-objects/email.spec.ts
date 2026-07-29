import { Email } from './email';

describe('Email', () => {
  it('normalizes surrounding whitespace and casing', () => {
    expect(Email.from('  USER@Example.COM ').value).toBe('user@example.com');
  });
});
