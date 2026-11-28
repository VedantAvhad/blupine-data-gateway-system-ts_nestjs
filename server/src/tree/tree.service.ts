
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

export interface TreeRow {
  id: number;
  [key: string]: unknown;
}

interface PlantRow extends TreeRow {}

interface DeviceTypeRow extends TreeRow {}

interface MakeRow extends TreeRow {
  device_type_id: number;
}

interface ModelRow extends TreeRow {
  make_id: number;
}

interface DeviceRow extends TreeRow {
  model_id: number;
  plant_id: number;
}

export interface RegisterRow extends TreeRow {
  model_id: number;
}

interface PlantDeviceTypeRow extends TreeRow {
  plant_id: number;
  device_type_id: number;
}

interface DeviceNode extends DeviceRow {
  registers: RegisterRow[];
}

interface ModelNode extends ModelRow {
  devices: DeviceNode[];
  registers: RegisterRow[];
}

interface MakeNode extends MakeRow {
  models: ModelNode[];
}

interface DeviceTypeNode extends DeviceTypeRow {
  makes: MakeNode[];
}

@Injectable()
export class TreeService {
  constructor(private readonly db: DatabaseService) {}

  async getFullTree(): Promise<Record<string, unknown>[]> {
    // Fetch all seven tables concurrently.
    const [
      plantsRes,
      deviceTypesRes,
      makesRes,
      modelsRes,
      devicesRes,
      registersRes,
      plantDeviceTypesRes,
    ] = await Promise.all([
      this.db.query<PlantRow>('SELECT * FROM plants'),
      this.db.query<DeviceTypeRow>('SELECT * FROM device_types'),
      this.db.query<MakeRow>('SELECT * FROM makes'),
      this.db.query<ModelRow>('SELECT * FROM models'),
      this.db.query<DeviceRow>('SELECT * FROM devices'),
      this.db.query<RegisterRow>('SELECT * FROM registers'),
      this.db.query<PlantDeviceTypeRow>(
        'SELECT * FROM plant_device_types',
        ),
    ]);

    const plants = plantsRes.rows;
    const deviceTypes = deviceTypesRes.rows;
    const makes = makesRes.rows;
    const models = modelsRes.rows;
    const devices = devicesRes.rows;
    const registers = registersRes.rows;
    const plantDeviceTypes = plantDeviceTypesRes.rows;

    // Build lookup maps.
    const deviceTypeMap = new Map<number, DeviceTypeNode>();
    const makeMap = new Map<number, MakeNode>();
    const modelMap = new Map<number, ModelNode>();
    const deviceMap = new Map<number, DeviceNode>();

    deviceTypes.forEach((dt) => {
      deviceTypeMap.set(dt.id, {
        ...dt,
        makes: [],
      });
    });

    makes.forEach((make) => {
      makeMap.set(make.id, {
        ...make,
        models: [],
      });
    });

    models.forEach((model) => {
      modelMap.set(model.id, {
        ...model,
        devices: [],
        registers: [],
      });
    });

    devices.forEach((device) => {
      deviceMap.set(device.id, {
        ...device,
        registers: [],
      });
    });

    // Devices -> Models.
    devices.forEach((device) => {
      const model = modelMap.get(device.model_id);

      if (model) {
        const deviceNode = deviceMap.get(device.id);

        if (deviceNode) {
          model.devices.push(deviceNode);
        }
      }
    });

    // Registers -> Models and Devices.
    registers.forEach((register) => {
      const model = modelMap.get(register.model_id);

      if (!model) return;

      model.registers.push(register);

      model.devices.forEach((device) => {
        device.registers.push(register);
      });
    });

    // Models -> Makes.
    models.forEach((model) => {
      const make = makeMap.get(model.make_id);
      const modelNode = modelMap.get(model.id);

      if (make && modelNode) {
        make.models.push(modelNode);
      }
    });

    // Makes -> Device Types.
    makes.forEach((make) => {
      const deviceType = deviceTypeMap.get(make.device_type_id);
      const makeNode = makeMap.get(make.id);

      if (deviceType && makeNode) {
        deviceType.makes.push(makeNode);
      }
    });

    // Build final plant hierarchy.
    return plants.map((plant) => {
      const assignedDeviceTypeIds = plantDeviceTypes
        .filter((assignment) => assignment.plant_id === plant.id)
        .map((assignment) => assignment.device_type_id);

      const plantDeviceTypesTree = assignedDeviceTypeIds.flatMap(
        (deviceTypeId) => {
            const deviceType = deviceTypeMap.get(deviceTypeId);

            if (!deviceType) return [];

            return [{
            ...deviceType,
            makes: deviceType.makes.map((make) => ({
                ...make,
                models: make.models.map((model) => ({
                ...model,
                devices: model.devices.filter(
                    (device) => device.plant_id === plant.id,
                ),
                })),
            })),
            }];
        },
        );

      // Build flat device list for this plant.
      const flatDevices: DeviceNode[] = [];

      plantDeviceTypesTree.forEach((deviceType) => {
        deviceType.makes.forEach((make) => {
          make.models.forEach((model) => {
            model.devices.forEach((device) => {
              flatDevices.push(device);
            });
          });
        });
      });

      return {
        ...plant,
        deviceTypes: plantDeviceTypesTree,
        devices: flatDevices,
      };
    });
  }
}
