"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CsvService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
let CsvService = class CsvService {
    records = [];
    uploadedCSVs = {};
    list() {
        return this.records;
    }
    import(records) {
        this.records.push(...records);
        return records.length;
    }
    clear() {
        this.records.length = 0;
    }
    storeCsv(rows) {
        const id = (0, crypto_1.randomUUID)();
        this.uploadedCSVs[id] = rows;
        return id;
    }
    getCsv(id) {
        return this.uploadedCSVs[id];
    }
};
exports.CsvService = CsvService;
exports.CsvService = CsvService = __decorate([
    (0, common_1.Injectable)()
], CsvService);
//# sourceMappingURL=csv.service.js.map