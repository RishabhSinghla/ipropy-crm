/**
 * The schema for an update: every field may be left out, and a field left out
 * stays left out.
 *
 * Use this instead of `schema.partial()`. From zod 4, `partial()` still fills in
 * a field's `.default()` when the request did not send it, so changing only a
 * name would quietly put every other setting back to its starting value.
 */
import { z } from 'zod';

type WithoutDefault<T> = T extends z.ZodDefault<infer Inner> ? Inner : T;

type UpdateShape<Shape extends z.core.$ZodShape> = {
  [Key in keyof Shape]: z.ZodOptional<WithoutDefault<Shape[Key]>>;
};

export function partialUpdate<Shape extends z.core.$ZodShape>(
  schema: z.ZodObject<Shape>,
): z.ZodObject<UpdateShape<Shape>> {
  const shape = Object.fromEntries(
    Object.entries(schema.shape).map(([key, field]) => {
      const bare = field instanceof z.ZodDefault ? field.unwrap() : field;
      return [key, z.optional(bare)];
    }),
  );
  return z.object(shape) as unknown as z.ZodObject<UpdateShape<Shape>>;
}
