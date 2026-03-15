export type StandardRecord = {
  name: string;
  email: string;
  company: string;
  role: string;
};

export class ImportRecordsReqDto {
  /**
   * Mapping from standardized field name (name/email/company/role) -> CSV column header.
   */
  mapping: {
    name: string;
    email: string;
    company: string;
    role: string;
  };

  /**
   * Parsed CSV rows (each row is an object keyed by CSV header).
   */
  rows: Array<Record<string, string>>;
}

export class ImportRecordsResDto {
  imported: number;
  errors: Array<{ rowIndex: number; message: string }>;
}
