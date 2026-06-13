import { childOf, defineEntitySpec } from "../specHelpers.js";
import { EntityBatchMapperSpec } from "../types.js";
import type { ContactEntity, EntityElement, Person, PersonEntity, StructuredAddress } from "@superoffice/webapi";
import { ADDRESS_COLUMNS, CONTACT_ADDRESS_POSTAL_TYPE, CONTACT_ADDRESS_STREET_TYPE } from "./shared/address.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";

type PersonLike = Person & Partial<PersonEntity>;

type ContactEntityInput = ContactEntity & {
  persons?: PersonLike[];
};

function pickElementValue(element: EntityElement): string {
  return element.value ?? element.strippedValue ?? "";
}

function pickContactId(contact: ContactEntityInput): number {
  return contact.contactId ?? 0;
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

function buildAddressRow(
  ownerId: number,
  atypeIdx: number,
  structured: StructuredAddress,
  latitude: number | undefined,
  longitude: number | undefined
): Record<string, unknown> {
  return {
    owner_id: ownerId,
    atype_idx: atypeIdx,
    address1: structured.address1 ?? "",
    address2: structured.address2 ?? "",
    address3: structured.address3 ?? "",
    city: structured.city ?? "",
    state: structured.state ?? "",
    county: structured.county ?? "",
    zipcode: structured.zipcode ?? "",
    wgs84_latitude: latitude ?? null,
    wgs84_longitude: longitude ?? null
  };
}

export function createContactEntitySpec(): EntityBatchMapperSpec<ContactEntityInput> {
  return defineEntitySpec<ContactEntityInput>({
    entityType: "contact",
    tableName: "contact",
    physicalTableName: "contact",
    tableKind: "built-in",
    primaryKeyColumn: "contact_id",
    columns: ["contact_id", "name", "country_id", "business_idx", "category_idx"],
    dynamicColumnPrefixes: ["x_"],
    keys: ["contact_id"],
    extractRows: (entity) => [{
      contact_id: pickContactId(entity),
      name: entity.name ?? "",
      country_id: entity.country?.countryId ?? 0,
      business_idx: entity.business?.id ?? 0,
      category_idx: entity.category?.id ?? 0,
      ...pickExtraFields(entity.customFields),
    }],
    children: [
      childOf("emails", {
        entityType: "contact.email",
        tableName: "contact.email",
        physicalTableName: "email",
        tableKind: "built-in",
        columns: ["contact_id", "person_id", "email_address"],
        keys: ["contact_id", "person_id", "email_address"],
        extractRows: (value, entity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          const contactId = pickContactId(entity);
          return value.map((email) => ({
            contact_id: contactId,
            person_id: 0,
            email_address: pickElementValue(email as EntityElement)
          }));
        }
      }),
      childOf("urls", {
        entityType: "contact.url",
        tableName: "contact.url",
        physicalTableName: "url",
        tableKind: "built-in",
        columns: ["contact_id", "url_address"],
        keys: ["contact_id", "url_address"],
        extractRows: (value, entity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          const contactId = pickContactId(entity);
          return value.map((url) => ({
            contact_id: contactId,
            url_address: pickElementValue(url as EntityElement)
          }));
        }
      }),
      childOf("phones", {
        entityType: "contact.phone",
        tableName: "contact.phone",
        physicalTableName: "phone",
        tableKind: "built-in",
        columns: ["contact_id", "person_id", "phone_number", "is_fax"],
        keys: ["contact_id", "person_id", "phone_number", "is_fax"],
        extractRows: (value, entity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          const contactId = pickContactId(entity);
          return value.map((phone) => ({
            contact_id: contactId,
            person_id: 0,
            phone_number: pickElementValue(phone as EntityElement),
            is_fax: 0
          }));
        }
      }),
      childOf("faxes", {
        entityType: "contact.fax",
        tableName: "contact.fax",
        physicalTableName: "phone",
        tableKind: "built-in",
        columns: ["contact_id", "person_id", "phone_number", "is_fax"],
        keys: ["contact_id", "person_id", "phone_number", "is_fax"],
        extractRows: (value, entity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          const contactId = pickContactId(entity);
          return value.map((fax) => ({
            contact_id: contactId,
            person_id: 0,
            phone_number: pickElementValue(fax as EntityElement),
            is_fax: 1
          }));
        }
      }),
      childOf("persons", {
        entityType: "contact.person",
        tableName: "contact.person",
        physicalTableName: "person",
        tableKind: "built-in",
        primaryKeyColumn: "person_id",
        columns: ["person_id", "contact_id", "firstname", "lastname"],
        keys: ["person_id"],
        linkedEntityType: "person",
        extractEntities: (value) => {
          if (!Array.isArray(value)) {
            return [];
          }

          return value;
        },
        extractRows: (value, entity) => {
          void value;
          void entity;
          return [];
        }
      }),
      childOf("address", {
        entityType: "contact.address",
        tableName: "contact.address",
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
            postal?: StructuredAddress;
            wgs84Latitude?: number;
            wgs84Longitude?: number;
          };
          const contactId = pickContactId(entity);
          const latitude = address.wgs84Latitude;
          const longitude = address.wgs84Longitude;
          const rows: Record<string, unknown>[] = [];

          if (hasStructuredAddressValue(address.postal)) {
            rows.push(buildAddressRow(
              contactId,
              CONTACT_ADDRESS_POSTAL_TYPE,
              address.postal as StructuredAddress,
              latitude,
              longitude
            ));
          }

          if (hasStructuredAddressValue(address.street)) {
            rows.push(buildAddressRow(
              contactId,
              CONTACT_ADDRESS_STREET_TYPE,
              address.street as StructuredAddress,
              latitude,
              longitude
            ));
          }

          return rows;
        }
      }),
      childOf("customFields", {
        entityType: "contact.udef-small",
        tableName: "contact.udef-small",
        physicalTableName: "udcontactsmall",
        tableKind: "udef-small",
        columns: ["contact_id"],
        dynamicColumnPrefixes: [""],
        keys: ["contact_id"],
        extractRows: (value, entity) => {
          const udef = pickUdefFields(value);
          const keys = Object.keys(udef);
          if (keys.length === 0) {
            return [];
          }

          return [{
            contact_id: pickContactId(entity),
            ...udef,
          }];
        }
      })
    ]
  });
}
