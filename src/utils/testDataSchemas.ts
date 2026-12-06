
import { z } from 'zod';

export const loginDataSchema = z.array(
    z.object({
        scenario: z.string().min(1),
        username: z.string(),
        password: z.string(),
        expectedResult: z.enum(['success', 'failure']),
    })
);

export type LoginTestData = z.infer<typeof loginDataSchema>;
