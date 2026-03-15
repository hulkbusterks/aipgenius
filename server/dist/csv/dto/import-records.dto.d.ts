export type StandardRecord = {
    name: string;
    email: string;
    company: string;
    role: string;
};
export declare class ImportRecordsReqDto {
    mapping: {
        name: string;
        email: string;
        company: string;
        role: string;
    };
    rows: Array<Record<string, string>>;
}
export declare class ImportRecordsResDto {
    imported: number;
    errors: Array<{
        rowIndex: number;
        message: string;
    }>;
}
