import mongoose from 'mongoose';
import { FundraiserSchema } from './fundraiser.schema';

describe('Fundraiser persistence schema', () => {
  it('defines union-typed fields as explicit strings without a database connection', () => {
    expect(FundraiserSchema.path('category').instance).toBe('String');
    expect(FundraiserSchema.path('state').instance).toBe('String');
    expect(FundraiserSchema.path('type').instance).toBe('String');
    expect(FundraiserSchema.path('description').instance).toBe('String');
    expect(FundraiserSchema.path('image').instance).toBe('String');
  });

  it('preserves the category enum and rejects invalid values', () => {
    const Model = mongoose.model('FundraiserSchemaValidation', FundraiserSchema);
    try {
      const draft = new Model({
        category: 'invalid-category', state: 'Sousse', type: 'Forme',
        user: new mongoose.Types.ObjectId(), zipCode: 4000, goal: 100, title: 'School support',
      });
      expect(draft.validateSync()?.errors.category).toBeDefined();
      draft.category = 'education';
      expect(draft.validateSync()).toBeUndefined();
    } finally {
      mongoose.deleteModel('FundraiserSchemaValidation');
    }
  });
});
