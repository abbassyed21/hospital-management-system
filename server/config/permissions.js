/* ROLE PERMISSIONS
   Four roles: admin, doctor, staff (nurses/lab/pharmacy), receptionist.
   Only admin can delete, anywhere — that's the one hard rule. Everything
   else is "what does this role actually need to touch day to day":

   - admin        full control of every module, only role that deletes.
   - doctor        reads everything clinical + operational; can update
                    patients, appointments, and lab reports (their own
                    orders/results); read-only on staff/billing/pharmacy/
                    doctor directory.
   - staff         (nurses, lab techs, pharmacists) update patients, rooms,
                    lab reports, and pharmacy stock day-to-day; read-only
                    elsewhere.
   - receptionist   owns registration, scheduling, and billing; read-only
                    on clinical modules (patients, doctors, staff, lab
                    reports, pharmacy, rooms) since front desk shouldn't
                    edit clinical data.

   Add/remove an action string per role to change what that role can do.
   Leaving a role out of a module (or giving it []) means no access at all —
   the frontend nav item is hidden and the API returns 403. */

module.exports = {
  patients: {
    admin: ["create", "read", "update", "delete"],
    doctor: ["read", "update"],
    staff: ["read", "update"],
    receptionist: ["create", "read", "update"],
  },
  doctors: {
    admin: ["create", "read", "update", "delete"],
    doctor: ["read"],
    staff: ["read"],
    receptionist: ["read"],
  },
  staff: {
    admin: ["create", "read", "update", "delete"],
    doctor: ["read"],
    staff: ["read"],
    receptionist: ["read"],
  },
  appointments: {
    admin: ["create", "read", "update", "delete"],
    doctor: ["read", "update"],
    staff: ["read", "update"],
    receptionist: ["create", "read", "update"],
  },
  bills: {
    admin: ["create", "read", "update", "delete"],
    doctor: ["read"],
    staff: ["read"],
    receptionist: ["create", "read", "update"],
  },
  medicines: {
    admin: ["create", "read", "update", "delete"],
    doctor: ["read"],
    staff: ["read", "update"],
    receptionist: ["read"],
  },
  rooms: {
    admin: ["create", "read", "update", "delete"],
    doctor: ["read"],
    staff: ["read", "update"],
    receptionist: ["read"],
  },
  labReports: {
    admin: ["create", "read", "update", "delete"],
    doctor: ["create", "read", "update"],
    staff: ["read", "update"],
    receptionist: ["read"],
  },
};
