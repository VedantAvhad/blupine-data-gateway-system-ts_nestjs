import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import ExcelJS from 'exceljs';

import { DatabaseService } from '../database/database.service.js';

interface RegisterExcelRow {
  address: number;
  functionCode: number;
  type: string;
  multiplier: number;
  unit: string | null;
  displayName: string;
  description: string | null;
}

@Injectable()
export class UploadsService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  async processExcel(
    fileBuffer: Buffer,
    modelId: number,
  ) {
    const workbook = new ExcelJS.Workbook();

    try {
        await workbook.xlsx.load(
        fileBuffer as unknown as Parameters<typeof workbook.xlsx.load>[0],
    );
    } catch {
      throw new BadRequestException('Invalid Excel file');
    }

    const sheet = workbook.worksheets[0];

    if (!sheet) {
      throw new BadRequestException('Invalid Excel file');
    }

    if (sheet.rowCount > 10000) {
      throw new BadRequestException('Excel file too large');
    }

    // HEADER MAPPING
    const columnMap: Record<string, number> = {};

    sheet.getRow(1).eachCell((cell, columnNumber) => {
      const header = String(cell.value ?? '')
        .trim()
        .toLowerCase();

      if (header) {
        columnMap[header] = columnNumber;
      }
    });

    const requiredHeaders = [
      'item',
      'register address',
      'function code',
      'data type',
    ];

    const missingHeaders = requiredHeaders.filter(
      (header) => !columnMap[header],
    );

    if (missingHeaders.length > 0) {
      throw new BadRequestException(
        `Missing Excel columns: ${missingHeaders.join(', ')}`,
      );
    }

    // BUILD VALID ROWS
    const rows: RegisterExcelRow[] = [];

    const getValue = (
      row: ExcelJS.Row,
      header: string,
    ): ExcelJS.CellValue | undefined => {
      const columnNumber = columnMap[header];

      return columnNumber
        ? row.getCell(columnNumber).value
        : undefined;
    };

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;

      const item = getValue(row, 'item');
      const address = getValue(row, 'register address');
      const functionCode = getValue(row, 'function code');
      const type = getValue(row, 'data type');
      const factor = getValue(row, 'factor');
      const unit = getValue(row, 'unit');
      const note = getValue(row, 'note');

      if (
        !item ||
        address === undefined ||
        address === null ||
        !type ||
        functionCode === undefined ||
        functionCode === null
      ) {
        return;
      }

      const parsedAddress = Number(address);
      const parsedFunction = Number(functionCode);

      if (
        !Number.isFinite(parsedAddress) ||
        !Number.isFinite(parsedFunction)
      ) {
        return;
      }

      rows.push({
        address: parsedAddress,
        functionCode: parsedFunction,
        type: String(type).trim(),
        multiplier: Number(factor) || 1,
        unit: unit ? String(unit) : null,
        displayName: String(item).trim(),
        description: note ? String(note) : null,
      });
    });

    if (rows.length === 0) {
      throw new BadRequestException(
        'No valid rows found in Excel',
      );
    }

    // TRANSACTIONAL BULK INSERT
    try {
      const inserted = await this.databaseService.transaction(
        async (client) => {
          let insertedCount = 0;

          // Keep each batch below PostgreSQL's parameter limit.
          const batchSize = 5000;

          for (
            let start = 0;
            start < rows.length;
            start += batchSize
          ) {
            const batch = rows.slice(
              start,
              start + batchSize,
            );

            const values: string[] = [];
            const params: (
              string | number | null
            )[] = [];

            let parameterIndex = 1;

            for (const row of batch) {
              values.push(
                `($${parameterIndex++}, $${parameterIndex++}, $${parameterIndex++}, $${parameterIndex++}, $${parameterIndex++}, $${parameterIndex++}, $${parameterIndex++}, $${parameterIndex++})`,
              );

              params.push(
                modelId,
                row.address,
                row.functionCode,
                row.type,
                row.multiplier,
                row.unit,
                row.displayName,
                row.description,
              );
            }

            const result = await client.query(
              `INSERT INTO registers (
                model_id,
                address,
                function_code,
                type,
                multiplier,
                unit,
                display_name,
                description
              )
              VALUES ${values.join(', ')}
              ON CONFLICT (model_id, address)
              DO NOTHING`,
              params,
            );

            insertedCount += result.rowCount ?? 0;
          }

          return insertedCount;
        },
      );

      return {
        message: 'Excel processed successfully',
        inserted,
      };
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === '23503'
      ) {
        throw new ConflictException('Invalid model ID');
      }

      throw error;
    }
  }
}