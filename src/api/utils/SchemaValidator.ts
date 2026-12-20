import Ajv, { AnySchema, ValidateFunction } from 'ajv';

export class SchemaValidator {
    private readonly ajv: Ajv;

    constructor() {
        this.ajv = new Ajv({
            allErrors: true,
            strict: false,
            validateSchema: true,
        });
    }

    isValid<T>(schema: AnySchema, data: unknown): data is T {
        const validate: ValidateFunction<T> = this.ajv.compile<T>(schema);

        return validate(data) === true;
    }

    assertValid<T>(schema: AnySchema, data: unknown): asserts data is T {
        const validate: ValidateFunction<T> = this.ajv.compile<T>(schema);

        if (!validate(data)) {
            const errors = this.ajv.errorsText(validate.errors, {
                separator: '\n',
            });

            throw new Error(`JSON Schema validation failed:\n${errors}`);
        }
    }
}

export const schemaValidator: SchemaValidator = new SchemaValidator();
