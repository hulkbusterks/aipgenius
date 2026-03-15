"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CsvController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const sync_1 = require("csv-parse/sync");
const import_records_dto_1 = require("./dto/import-records.dto");
const upload_preview_dto_1 = require("./dto/upload-preview.dto");
const csv_service_1 = require("./csv.service");
const common_2 = require("@nestjs/common");
let CsvController = class CsvController {
    csvService;
    constructor(csvService) {
        this.csvService = csvService;
    }
    upload(file) {
        if (!file) {
            throw new Error("No file uploaded");
        }
        const text = file.buffer.toString("utf-8");
        const records = (0, sync_1.parse)(text, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
        });
        const headers = records.length > 0 ? Object.keys(records[0]) : [];
        const preview = records.slice(0, 5);
        const csvId = this.csvService.storeCsv(records);
        return { headers, preview, csvId };
    }
    import(body) {
        const { mapping, csvId } = body;
        const rows = this.csvService.getCsv(csvId) ?? [];
        const errors = [];
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mapped = rows.map((row, idx) => {
            const record = {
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
            }
            else if (!emailRegex.test(record.email)) {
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
    records() {
        return this.csvService.list();
    }
    getRows(csvId) {
        return this.csvService.getCsv(csvId) ?? [];
    }
};
exports.CsvController = CsvController;
__decorate([
    (0, common_1.Post)("upload"),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)("file")),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", upload_preview_dto_1.UploadPreviewResDto)
], CsvController.prototype, "upload", null);
__decorate([
    (0, common_1.Post)("import"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", import_records_dto_1.ImportRecordsResDto)
], CsvController.prototype, "import", null);
__decorate([
    (0, common_1.Get)("records"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], CsvController.prototype, "records", null);
__decorate([
    (0, common_1.Get)("rows/:csvId"),
    __param(0, (0, common_2.Param)("csvId")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CsvController.prototype, "getRows", null);
exports.CsvController = CsvController = __decorate([
    (0, common_1.Controller)("csv"),
    __metadata("design:paramtypes", [csv_service_1.CsvService])
], CsvController);
//# sourceMappingURL=csv.controller.js.map