export type ValidationErrors<Field extends string> = Partial<Record<Field, string>>;

export interface ValidationRule<Field extends string> {
  key: Field;
  label: string;
}

export class Validator<Field extends string> {
  private readonly fieldLabels: Record<Field, string>;
  private readonly fieldOrder: Field[];
  private errors: ValidationErrors<Field>;

  constructor(fields: ValidationRule<Field>[]) {
    this.fieldLabels = fields.reduce(
      (labels, field) => ({
        ...labels,
        [field.key]: field.label
      }),
      {} as Record<Field, string>
    );
    this.fieldOrder = fields.map((field) => field.key);
    this.errors = {};
  }

  createError(label: string): string {
    return `${label} is required.`;
  }

  showError(field: Field, value: string): ValidationErrors<Field> {
    const nextErrors = { ...this.errors };
    const label = this.fieldLabels[field];

    if (this.isEmpty(value)) {
      nextErrors[field] = this.createError(label);
    } else {
      delete nextErrors[field];
    }

    this.errors = nextErrors;
    return this.getErrors();
  }

  validate(values: Record<Field, string>): ValidationErrors<Field> {
    this.clearErrors();

    this.fieldOrder.forEach((field) => {
      this.showError(field, values[field]);
    });

    return this.getErrors();
  }

  clearError(field: Field): ValidationErrors<Field> {
    const nextErrors = { ...this.errors };
    delete nextErrors[field];
    this.errors = nextErrors;
    return this.getErrors();
  }

  clearErrors(): ValidationErrors<Field> {
    this.errors = {};
    return this.getErrors();
  }

  getErrors(): ValidationErrors<Field> {
    return { ...this.errors };
  }

  hasErrors(errors: ValidationErrors<Field> = this.errors): boolean {
    return Object.keys(errors).length > 0;
  }

  getFirstInvalidField(errors: ValidationErrors<Field> = this.errors): Field | null {
    return this.fieldOrder.find((field) => Boolean(errors[field])) ?? null;
  }

  private isEmpty(value: string): boolean {
    return value.trim().length === 0;
  }
}
