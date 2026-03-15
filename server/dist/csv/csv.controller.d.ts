import { ImportRecordsResDto, StandardRecord } from "./dto/import-records.dto";
import { UploadPreviewResDto } from "./dto/upload-preview.dto";
import { CsvService } from "./csv.service";
export declare class CsvController {
    private readonly csvService;
    constructor(csvService: CsvService);
    upload(file: Express.Multer.File): UploadPreviewResDto;
    import(body: {
        mapping: Record<string, string>;
        csvId: string;
    }): ImportRecordsResDto;
    records(): StandardRecord[];
    getRows(csvId: string): Record<string, string>[];
}
