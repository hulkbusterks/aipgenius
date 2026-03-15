import { Injectable } from "@nestjs/common";
import { StandardRecord } from "./dto/import-records.dto";
import { randomUUID } from "crypto";

@Injectable()
export class CsvService {
  private readonly records: StandardRecord[] = [];
  private readonly uploadedCSVs: Record<string, Array<Record<string, string>>> = {};

  list() {
    return this.records;
  }

  import(records: StandardRecord[]) {
    this.records.push(...records);
    return records.length;
  }

  clear() {
    this.records.length = 0;
  }

  storeCsv(rows: Array<Record<string, string>>): string {
    const id = randomUUID();
    this.uploadedCSVs[id] = rows;
    return id;
  }

  getCsv(id: string): Array<Record<string, string>> | undefined {
    return this.uploadedCSVs[id];
  }
}
