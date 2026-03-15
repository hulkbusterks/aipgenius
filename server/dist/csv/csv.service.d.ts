import { StandardRecord } from "./dto/import-records.dto";
export declare class CsvService {
    private readonly records;
    private readonly uploadedCSVs;
    list(): StandardRecord[];
    import(records: StandardRecord[]): number;
    clear(): void;
    storeCsv(rows: Array<Record<string, string>>): string;
    getCsv(id: string): Array<Record<string, string>> | undefined;
}
