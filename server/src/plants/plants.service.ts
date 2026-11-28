
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { CreatePlantDto } from './dto/create-plant.dto.js';
import { UpdatePlantDto } from './dto/update-plant.dto.js';

@Injectable()
export class PlantsService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // ================= CREATE =================

  async createPlant(dto: CreatePlantDto) {
    const name = dto.name.trim();
    const location = dto.location?.trim() || null;

    const result = await this.databaseService.query(
      `INSERT INTO plants (name, location)
       VALUES ($1, $2)
       RETURNING *`,
      [name, location],
    );

    return result.rows[0];
  }

  // ================= GET ALL =================

  async getPlants() {
    const result = await this.databaseService.query(
      'SELECT * FROM plants ORDER BY id DESC',
    );

    return result.rows;
  }

  // ================= UPDATE =================

  async updatePlant(id: number, dto: UpdatePlantDto) {
    const name = dto.name.trim();
    const location = dto.location?.trim() || null;

    const result = await this.databaseService.query(
      `UPDATE plants
       SET name = $1, location = $2
       WHERE id = $3
       RETURNING *`,
      [name, location, id],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('Plant not found');
    }

    return result.rows[0];
  }

  // ================= DELETE =================

  async deletePlant(id: number) {
    const result = await this.databaseService.query(
      `DELETE FROM plants
       WHERE id = $1
       RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('Plant not found');
    }

    return {
      message: 'Plant deleted',
      plant: result.rows[0],
    };
  }
}