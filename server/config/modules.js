/* MODULES REGISTRY
   Maps each frontend storeKey to its DB table, generated-ID prefix, and the
   column list used for SELECT / INSERT / UPDATE. Column order here doesn't
   matter — the router always reads/writes by name. */

module.exports = {
  patients: {
    table: "patients",
    idPrefix: "PT",
    columns: ["id", "name", "age", "gender", "phone", "condition", "doctor", "ward", "status", "admitted"],
  },
  doctors: {
    table: "doctors",
    idPrefix: "DR",
    columns: ["id", "name", "specialty", "phone", "email", "patients", "status", "shift"],
  },
  staff: {
    table: "staff",
    idPrefix: "ST",
    columns: ["id", "name", "role", "department", "phone", "status", "shift"],
  },
  appointments: {
    table: "appointments",
    idPrefix: "AP",
    columns: ["id", "patient", "doctor", "date", "time", "type", "status"],
  },
  bills: {
    table: "bills",
    idPrefix: "BL",
    columns: ["id", "patient", "service", "amount", "status", "date"],
  },
  medicines: {
    table: "medicines",
    idPrefix: "MD",
    columns: ["id", "name", "category", "stock", "reorder", "supplier", "status"],
  },
  rooms: {
    table: "rooms",
    idPrefix: "RM",
    columns: ["id", "ward", "type", "capacity", "occupied", "patient", "status"],
  },
  labReports: {
    table: "lab_reports",
    idPrefix: "LB",
    columns: ["id", "patient", "test", "orderedBy", "date", "result", "status"],
  },
};
