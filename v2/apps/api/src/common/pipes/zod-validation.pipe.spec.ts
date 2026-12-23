import { BadRequestException } from '@nestjs/common';
import { createDonationSchema, createFundraiserSchema } from '@3aweni/shared';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  it('coerces a valid donation amount and applies defaults', () => {
    const pipe = new ZodValidationPipe(createDonationSchema);
    expect(pipe.transform({ amount: '50' })).toEqual({
      amount: 50,
      tip: 0,
      incognito: false,
      message: '',
    });
  });

  it.each([
    { amount: 0 },
    { amount: 1.5 },
    { amount: 1_000_001 },
    { amount: 30, message: 'x'.repeat(151) },
  ])('rejects an out-of-range donation: %j', (input) => {
    expect(() => new ZodValidationPipe(createDonationSchema).transform(input))
      .toThrow(BadRequestException);
  });

  it('normalizes a valid fundraiser request', () => {
    const input = { category: 'education', state: 'Sousse', type: 'Forme',
      zipCode: '4000', title: '  School support  ', goal: '150' };
    expect(new ZodValidationPipe(createFundraiserSchema).transform(input)).toEqual({
      ...input, zipCode: 4000, title: 'School support', goal: 150,
    });
  });

  it('includes field-specific validation errors', () => {
    const pipe = new ZodValidationPipe(createDonationSchema);
    try {
      pipe.transform({ amount: 0, tip: -1 });
      throw new Error('expected validation failure');
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect((error as BadRequestException).getResponse()).toMatchObject({
        error: 'Validation failed',
        message: expect.arrayContaining([
          expect.stringMatching(/^amount:/),
          expect.stringMatching(/^tip:/),
        ]),
      });
    }
  });
});
