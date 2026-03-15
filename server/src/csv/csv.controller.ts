import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { parse } from "csv-parse/sync";
import {
  ImportRecordsReqDto,
  ImportRecordsResDto,
  StandardRecord,
} from "./dto/import-records.dto";
import { UploadPreviewResDto } from "./dto/upload-preview.dto";
import { CsvService } from "./csv.service";
import { Param } from "@nestjs/common";

@Controller("csv")
export class CsvController {
  constructor(private readonly csvService: CsvService) {}

  @Post("upload")
  @UseInterceptors(FileInterceptor("file"))
  upload(@UploadedFile() file: Express.Multer.File): UploadPreviewResDto {
    if (!file) {
      throw new Error("No file uploaded");
    }

    const text = file.buffer.toString("utf-8");
    const records = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Array<Record<string, string>>;

    const headers = records.length > 0 ? Object.keys(records[0]) : [];
    const preview = records.slice(0, 5);
    const csvId = this.csvService.storeCsv(records);

    return { headers, preview, csvId };
  }

  @Post("import")
  import(@Body() body: { mapping: Record<string, string>; csvId: string }): ImportRecordsResDto {
    const { mapping, csvId } = body;
    const rows = this.csvService.getCsv(csvId) ?? [];


    const errors: Array<{ rowIndex: number; message: string }> = [];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mapped: StandardRecord[] = rows.map((row, idx) => {
      const record: StandardRecord = {
        name: row[mapping.name]?.trim() ?? "",
        email: row[mapping.email]?.trim() ?? "",
        company: row[mapping.company]?.trim() ?? "",
        role: row[mapping.role]?.trim() ?? "",
      };

      if (!record.name || !record.email) {
        errors.push({
          rowIndex: idx,
          message: "Missing required field(s): name and email are required.",
        });
      } else if (!emailRegex.test(record.email)) {
        errors.push({
          rowIndex: idx,
          message: "Invalid email address.",
        });
      }

      return record;
    });

    const importedCount = this.csvService.import(mapped);

    return { imported: importedCount, errors };
  }

  @Get("records")
  records(): StandardRecord[] {
    return this.csvService.list();
  }

  @Get("rows/:csvId")
  getRows(@Param("csvId") csvId: string) {
    return this.csvService.getCsv(csvId) ?? [];
  }
}
