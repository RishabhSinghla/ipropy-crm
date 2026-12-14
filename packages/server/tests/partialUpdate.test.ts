import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { partialUpdate } from '../src/utils/partialUpdate.js';

const viewSchema = z.object({
  name: z.string(),
  columns: z.array(z.string()).default([]),
  isShared: z.boolean().default(false),
  note: z.string().nullable().optional(),
});

describe('partialUpdate', () => {
  it('leaves out what the request left out, rather than filling in defaults', () => {
    expect(partialUpdate(viewSchema).parse({ name: 'Hot buyers' })).toEqual({ name: 'Hot buyers' });
    expect(partialUpdate(viewSchema).parse({})).toEqual({});
  });

  it('still keeps and checks what the request did send', () => {
    expect(partialUpdate(viewSchema).parse({ isShared: true, note: null })).toEqual({ isShared: true, note: null });
    expect(partialUpdate(viewSchema).safeParse({ isShared: 'yes' }).success).toBe(false);
  });
});
