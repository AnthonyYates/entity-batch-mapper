import { childOf, defineEntitySpec } from "../specHelpers.js";
import { EntityBatchMapperSpec, columnsToNames } from "../types.js";
import type { ContactEntity, EntityElement, Person, PersonEntity, StructuredAddress } from "@superoffice/webapi";
import { ADDRESS_COLUMNS, CONTACT_ADDRESS_POSTAL_TYPE, CONTACT_ADDRESS_STREET_TYPE } from "./shared/address.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";
import { contactColumns } from "./shared/contact-columns.js";
import { emailExtractColumns } from "./shared/tables/email-extract.js";
import { phoneExtractColumns } from "./shared/tables/phone-extract.js";
import { urlExtractColumns } from "./shared/tables/url-extract.js";
import { addressExtractColumns } from "./shared/tables/address-extract.js";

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
    wgs84latitude: latitude ?? null,
    wgs84longitude: longitude ?? null
  };
}

export function createContactEntitySpec(): EntityBatchMapperSpec<ContactEntityInput> {
  return defineEntitySpec<ContactEntityInput>({
    entityType: "contact",
    tableName: "contact",
    physicalTableName: "contact",
    tableKind: "built-in",
    primaryKeyColumn: "contact_id",
    columns: contactColumns,
    dynamicColumnPrefixes: ["x_"],
    includeUdefColumns: true,
    keys: ["contact_id"],
    extractRows: (entity) => [{
      contact_id: pickContactId(entity),
      name: entity.name ?? "",
      country_id: entity.country?.countryId ?? 0,
      business_idx: entity.business?.id ?? 0,
      category_idx: entity.category?.id ?? 0,
      ...pickExtraFields(entity.customFields),
      ...pickUdefFields(entity.customFields, columnsToNames(contactColumns)),
    }],
    children: [
      childOf("emails", {
        entityType: "contact.email",
        tableName: "contact.email",
        physicalTableName: "email",
        tableKind: "built-in",
        columns: emailExtractColumns,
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
        columns: urlExtractColumns,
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
        columns: phoneExtractColumns,
        keys: ["owner_id", "ptype_idx", "phone"],
        extractRows: (value, entity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          const contactId = pickContactId(entity);
          return value.map((phone) => ({
            owner_id: contactId,
            ptype_idx: 2,
            phone: pickElementValue(phone as EntityElement)
          }));
        }
      }),
      childOf("faxes", {
        entityType: "contact.fax",
        tableName: "contact.fax",
        physicalTableName: "phone",
        tableKind: "built-in",
        columns: phoneExtractColumns,
        keys: ["owner_id", "ptype_idx", "phone"],
        extractRows: (value, entity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          const contactId = pickContactId(entity);
          return value.map((fax) => ({
            owner_id: contactId,
            ptype_idx: 4,
            phone: pickElementValue(fax as EntityElement)
          }));
        }
      }),
      childOf("persons", {
        entityType: "contact.person",
        tableName: "contact.person",
        physicalTableName: "person",
        tableKind: "built-in",
        primaryKeyColumn: "person_id",
        columns: [
          { name: "person_id", dataType: "int", source: "child" },
          { name: "contact_id", dataType: "int", source: "child" },
          { name: "firstname", dataType: "string", source: "child" },
          { name: "lastname", dataType: "string", source: "child" }
        ],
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
        columns: addressExtractColumns,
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
      })
    ]
  });
}
