import { z } from 'zod';

export const loginDataSchema = z.array(
    z.object({
        scenario: z.string().min(1),
        username: z.string(),
        password: z.string(),
        expectedResult: z.enum(['success', 'failure']),
    }),
);

export type LoginTestData = z.infer<typeof loginDataSchema>;

export const databaseBoundarySchema = z.array(
    z.object({
        scenario: z.string().min(1),
        name: z.string(),
        expectedResult: z.enum(['success', 'failure']),
    }),
);

export type DatabaseBoundaryTestData = z.infer<typeof databaseBoundarySchema>;

export const apiUserPayloadSchema = z.array(
    z.object({
        scenario: z.string().min(1),
        name: z.string(),
        email: z.string(),
        role: z.string(),
        expectedStatus: z.string().regex(/^\d+$/).transform(Number),
    }),
);

export const seedUserSchema = z.array(
    z.object({
        name: z.string().min(1),
        email: z.string().email(),
        role: z.string().min(1),
    }),
);

export const environmentMetadataSchema = z.object({
    environment: z.enum(['qa', 'staging', 'production']),
    dataClassification: z.enum(['synthetic', 'read-only']),
    allowGeneratedTestData: z.boolean(),
});

export type EnvironmentMetadata = z.infer<typeof environmentMetadataSchema>;

export type SeedUserTestData = z.infer<typeof seedUserSchema>;

export type ApiUserPayloadTestData = z.infer<typeof apiUserPayloadSchema>;
