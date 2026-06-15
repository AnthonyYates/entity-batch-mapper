import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

export const associateColumns: ColumnDef[] = [
  {
    name: "associate_id",
    dataType: "int",
    description: "Associate ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "person_id",
    dataType: "int",
    description: "Person ID",
    nullable: false,
    source: "entity"
  },
  {
    name: "name",
    dataType: "string",
    description: "Associate name",
    nullable: false,
    source: "entity"
  },
  {
    name: "group_idx",
    dataType: "int",
    description: "Group index",
    nullable: false,
    source: "entity"
  },
  {
    name: "type",
    dataType: "int",
    description: "Associate type",
    nullable: true,
    source: "entity"
  },
  {
    name: "deleted",
    dataType: "int",
    description: "Deletion flag",
    nullable: true,
    source: "entity"
  },
  ...auditTrailColumns
];
