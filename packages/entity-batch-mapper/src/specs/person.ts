import { childOf, defineEntitySpec } from "../specHelpers.js";
import { EntityBatchMapperSpec } from "../types.js";
import type { EntityElement, PersonEntity, StructuredAddress } from "@superoffice/webapi";
import { ADDRESS_COLUMNS, PERSON_ADDRESS_STREET_TYPE } from "./shared/address.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";

type PersonEntityInput = PersonEntity;

function pickElementValue(element: EntityElement): string {
  return element.value ?? element.strippedValue ?? "";
}

function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim() === "";
}

function hasStructuredAddressValue(value: StructuredAddress | undefined): boolean {
  if (!value) {
    return false;
  }

  return ![
    value.address1,
    value.address2,
    value.address3,
    value.city,
    value.state,
    value.county,
    value.zipcode
  ].every(isBlank);
}

export function createPersonEntitySpec(): EntityBatchMapperSpec<PersonEntityInput> {
  return defineEntitySpec<PersonEntityInput>({
    entityType: "person",
    tableName: "person",
    physicalTableName: "person",
    tableKind: "built-in",
    primaryKeyColumn: "person_id",
    columns: ["person_id", "contact_id", "firstname", "lastname"],
    dynamicColumnPrefixes: ["x_"],
    keys: ["person_id"],
    extractRows: (entity) => [{
      person_id: entity.personId ?? 0,
      contact_id: entity.contact?.contactId ?? 0,
      firstname: entity.firstname ?? "",
      lastname: entity.lastname ?? "",
      ...pickExtraFields(entity.customFields),
    }],
    children: [
      childOf("emails", {
        entityType: "person.email",
        tableName: "person.email",
        physicalTableName: "email",
        tableKind: "built-in",
        columns: ["contact_id", "person_id", "email_address"],
        keys: ["contact_id", "person_id", "email_address"],
        extractRows: (value, entity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          const personId = entity.personId ?? 0;
          const contactId = entity.contact?.contactId ?? 0;
          return value.map((email) => ({
            contact_id: contactId,
            person_id: personId,
            email_address: pickElementValue(email as EntityElement)
          }));
        }
      }),
      childOf("privatePhones", {
        entityType: "person.phone",
        tableName: "person.phone",
        physicalTableName: "phone",
        tableKind: "built-in",
        columns: ["contact_id", "person_id", "phone_number", "is_fax"],
        keys: ["contact_id", "person_id", "phone_number", "is_fax"],
        extractRows: (value, entity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          const personId = entity.personId ?? 0;
          const contactId = entity.contact?.contactId ?? 0;
          return value.map((phone) => ({
            contact_id: contactId,
            person_id: personId,
            phone_number: pickElementValue(phone as EntityElement),
            is_fax: 0
          }));
        }
      }),
      childOf("address", {
        entityType: "person.address",
        tableName: "person.address",
        physicalTableName: "address",
        tableKind: "built-in",
        columns: ADDRESS_COLUMNS,
        keys: ["owner_id", "atype_idx"],
        extractRows: (value, entity) => {
          if (!value || typeof value !== "object") {
            return [];
          }

          const address = value as {
            street?: StructuredAddress;
            wgs84Latitude?: number;
            wgs84Longitude?: number;
          };

          if (!hasStructuredAddressValue(address.street)) {
            return [];
          }

          return [{
            owner_id: entity.personId ?? 0,
            atype_idx: PERSON_ADDRESS_STREET_TYPE,
            address1: address.street?.address1 ?? "",
            address2: address.street?.address2 ?? "",
            address3: address.street?.address3 ?? "",
            city: address.street?.city ?? "",
            state: address.street?.state ?? "",
            county: address.street?.county ?? "",
            zipcode: address.street?.zipcode ?? "",
            wgs84_latitude: address.wgs84Latitude ?? null,
            wgs84_longitude: address.wgs84Longitude ?? null
          }];
        }
      }),
      childOf("customFields", {
        entityType: "person.udef-small",
        tableName: "person.udef-small",
        physicalTableName: "udpersonsmall",
        tableKind: "udef-small",
        columns: ["person_id"],
        dynamicColumnPrefixes: [""],
        keys: ["person_id"],
        extractRows: (value, entity) => {
          const udef = pickUdefFields(value);
          if (Object.keys(udef).length === 0) {
            return [];
          }

          return [{
            person_id: entity.personId ?? 0,
            ...udef,
          }];
        }
      })
    ]
  });
}
