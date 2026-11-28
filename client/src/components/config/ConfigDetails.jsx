// src/components/config/ConfigDetails.jsx

import React from "react";

// ================= FORMS =================
import PlantForm from "./forms/PlantForm";
import DeviceTypeForm from "./forms/DeviceTypeForm";
import MakeForm from "./forms/MakeForm";
import ModelForm from "./forms/ModelForm";
import DeviceForm from "./forms/DeviceForm";
import RegisterForm from "./forms/RegisterForm";
import BulkUploadForm from "./forms/BulkUploadForm";
import AssignDeviceTypeForm from "./forms/AssignDeviceTypeForm";

// ================= VIEWS =================
import PlantView from "./views/PlantView";
import DeviceTypeView from "./views/DeviceTypeView";
import MakeView from "./views/MakeView";
import ModelView from "./views/ModelView";
import DeviceView from "./views/DeviceView";
import RegisterView from "./views/RegisterView";

const ConfigDetails = ({
  selected,
  onSuccess,
  onSelect,
}) => {

  // ================= EMPTY =================
  if (!selected) {
    return (
      <div className="config-placeholder">
        <h5>Select something from the left</h5>
        <p>Choose or create configuration</p>
      </div>
    );
  }

  const type = selected?.type || "";

  const isCreate =
    type.startsWith("create_");

  const isEdit =
    type.startsWith("edit_");

  const isView =
    selected?.data &&
    !isCreate &&
    !isEdit;

  const baseType = type
    .replace("create_", "")
    .replace("edit_", "")
    .replace("view_", "")
    .replace("_view", "");

  // =====================================================
  // SPECIAL FORMS
  // =====================================================

  if (type === "assign_deviceType") {
    return (
      <AssignDeviceTypeForm
        selected={selected}
        onSuccess={onSuccess}
        onSelect={onSelect}
      />
    );
  }

  if (type === "bulk_register") {
    return (
      <BulkUploadForm
        selected={selected}
        onSuccess={onSuccess}
      />
    );
  }

  // =====================================================
  // VIEW MODE
  // =====================================================

  if (isView) {

    switch (baseType) {

      case "plant":
        return (
          <PlantView
            selected={selected}
          />
        );

      case "deviceType":
        return (
          <DeviceTypeView
            selected={selected}
          />
        );

      case "make":
        return (
          <MakeView
            selected={selected}
          />
        );

      case "model":
        return (
          <ModelView
            selected={selected}
            onSelect={onSelect}
          />
        );

      case "device":
        return (
          <DeviceView
            selected={selected}
          />
        );

      case "register":
        return (
          <RegisterView
            selected={selected}
            onSelect={onSelect}
          />
        );

      default:
        return (
          <div className="config-placeholder">
            <h5>Unsupported selection</h5>
          </div>
        );
    }
  }

  // =====================================================
  // FORM MODE
  // =====================================================

  switch (baseType) {

    case "plant":
      return (
        <PlantForm
          selected={selected}
          isEdit={isEdit}
          onSuccess={onSuccess}
        />
      );

    case "deviceType":
      return (
        <DeviceTypeForm
          selected={selected}
          isEdit={isEdit}
          onSuccess={onSuccess}
        />
      );

    case "make":
      return (
        <MakeForm
          selected={selected}
          isEdit={isEdit}
          onSuccess={onSuccess}
        />
      );

    case "model":
      return (
        <ModelForm
          selected={selected}
          isEdit={isEdit}
          onSuccess={onSuccess}
        />
      );

    case "device":
      return (
        <DeviceForm
          selected={selected}
          isEdit={isEdit}
          onSuccess={onSuccess}
        />
      );

    case "register":
      return (
        <RegisterForm
          selected={selected}
          isEdit={isEdit}
          onSuccess={onSuccess}
          onSelect={onSelect}
        />
      );

    default:
      return (
        <div className="config-placeholder">
          <h5>Unknown configuration type</h5>
        </div>
      );
  }
};

export default ConfigDetails;