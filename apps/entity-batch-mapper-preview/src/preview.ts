import { createDefaultMapper } from "@superoffice/entity-batch-mapper";
import { createAllEntityExamples, createSampleEntities } from "@superoffice/entity-batch-mapper-test-data";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { WebApi } = require("@superoffice/webapi") as typeof import("@superoffice/webapi");
type WebApiClient = InstanceType<typeof WebApi>;

type OutputMode = "preview" | "payload" | "both";
type MappingMode = "insert" | "upsert" | "both";
type SourceMode = "generated" | "webapi";
type WebApiAuthMode = "none" | "password" | "ticket" | "token";

type CliOptions = {
  entityType: string;
  count: number;
  mode: MappingMode;
  inputPath?: string;
  output: OutputMode;
  source: SourceMode;
  print: boolean;
  webApiBaseUrl?: string;
  webApiAuth: WebApiAuthMode;
  username?: string;
  password?: string;
  ticket?: string;
  token?: string;
  appToken?: string;
  associateId: number;
  showHelp: boolean;
  listEntities: boolean;
  allExamples: boolean;
};

const SUPPORTED_ENTITY_TYPES = [
  "associate",
  "appointment",
  "contact",
  "document",
  "person",
  "project",
  "sale",
  "selection",
  "ticket"
] as const;

function parseOutputMode(value: string): OutputMode {
  if (value === "preview" || value === "payload" || value === "both") {
    return value;
  }

  throw new Error(`Invalid output mode '${value}'. Use preview, payload, or both.`);
}

function parseMappingMode(value: string): MappingMode {
  if (value === "insert" || value === "upsert" || value === "both") {
    return value;
  }

  throw new Error(`Invalid mapper mode '${value}'. Use insert, upsert, or both.`);
}

function parseSourceMode(value: string): SourceMode {
  if (value === "generated" || value === "webapi") {
    return value;
  }

  throw new Error(`Invalid source '${value}'. Use generated or webapi.`);
}

function parseWebApiAuthMode(value: string): WebApiAuthMode {
  if (value === "none" || value === "password" || value === "ticket" || value === "token") {
    return value;
  }

  throw new Error(`Invalid webapi auth mode '${value}'. Use none, password, ticket, or token.`);
}

function parseBoolean(value: string): boolean {
  const normalized = value.toLowerCase();
  if (normalized === "true") {
    return true;
  }

  if (normalized === "false") {
    return false;
  }

  throw new Error(`Invalid boolean value '${value}'. Use true or false.`);
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    entityType: "contact",
    count: 3,
    mode: "both",
    output: "both",
    source: "generated",
    print: true,
    webApiAuth: "none",
    associateId: 1,
    showHelp: false,
    listEntities: false,
    allExamples: false
  };

  const positional: string[] = [];

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const nextValue = argv[index + 1];

    if (!arg) {
      continue;
    }

    if (!arg.startsWith("-")) {
      positional.push(arg);
      continue;
    }

    if (arg === "--help" || arg === "-h") {
      options.showHelp = true;
      continue;
    }

    if (arg === "--list-entities") {
      options.listEntities = true;
      continue;
    }

    if (arg === "--all-examples") {
      options.allExamples = true;
      continue;
    }

    if (arg === "--source" && nextValue) {
      options.source = parseSourceMode(nextValue);
      index += 1;
      continue;
    }

    if ((arg === "--entity" || arg === "--entityType") && nextValue) {
      options.entityType = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--count" && nextValue) {
      const parsed = Number.parseInt(nextValue, 10);
      options.count = Number.isNaN(parsed) ? options.count : parsed;
      index += 1;
      continue;
    }

    if (arg === "--mode" && nextValue) {
      options.mode = parseMappingMode(nextValue);
      index += 1;
      continue;
    }

    if (arg === "--output" && nextValue) {
      options.output = parseOutputMode(nextValue);
      index += 1;
      continue;
    }

    if (arg === "--input" && nextValue) {
      options.inputPath = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--print" && nextValue) {
      options.print = parseBoolean(nextValue);
      index += 1;
      continue;
    }

    if ((arg === "--base-url" || arg === "--webapi-base-url") && nextValue) {
      options.webApiBaseUrl = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--webapi-auth" && nextValue) {
      options.webApiAuth = parseWebApiAuthMode(nextValue);
      index += 1;
      continue;
    }

    if (arg === "--username" && nextValue) {
      options.username = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--password" && nextValue) {
      options.password = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--ticket" && nextValue) {
      options.ticket = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--token" && nextValue) {
      options.token = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--app-token" && nextValue) {
      options.appToken = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--associate-id" && nextValue) {
      const parsed = Number.parseInt(nextValue, 10);
      options.associateId = Number.isNaN(parsed) ? options.associateId : parsed;
      index += 1;
      continue;
    }

    if (
      [
        "--source",
        "--entity",
        "--entityType",
        "--count",
        "--mode",
        "--input",
        "--output",
        "--print",
        "--base-url",
        "--webapi-base-url",
        "--webapi-auth",
        "--username",
        "--password",
        "--ticket",
        "--token",
        "--app-token",
        "--associate-id"
      ].includes(arg) &&
      !nextValue
    ) {
      throw new Error(`Missing value for option '${arg}'.`);
    }

    throw new Error(`Unknown option '${arg}'. Use --help to see valid options.`);
  }

  if (positional[0]) {
    options.entityType = positional[0];
  }
  if (positional[1]) {
    const parsedCount = Number.parseInt(positional[1], 10);
    if (!Number.isNaN(parsedCount)) {
      options.count = parsedCount;
    }
  }
  if (positional[2]) {
    options.mode = parseMappingMode(positional[2]);
  }

  return options;
}

function usage(): string {
  return [
    "Entity batch mapper preview",
    "",
    "Usage:",
    "  npm run preview -- --entity <type> --count <n> --mode <insert|upsert|both>",
    "  npm run preview -- <type> [count] [insert|upsert|both]",
    "  npm run preview -- --source webapi --all-examples --base-url <url> --webapi-auth <none|password|ticket|token>",
    "",
    "Options:",
    "  --source <generated|webapi>      Entity source mode (default: generated)",
    "  --entity, --entityType <type>   Entity type to map",
    "  --count <n>                     Number of generated sample entities (default: 3)",
    "  --mode <insert|upsert|both>     Mapper mode (default: both)",
    "  --input <path>                  JSON file containing an array of entities",
    "  --output <preview|payload|both> Output section to print (default: both)",
    "  --print <true|false>            Print results JSON to console (default: true)",
    "  --base-url, --webapi-base-url   SuperOffice base URL for webapi source",
    "  --webapi-auth <mode>            none | password | ticket | token (default: none)",
    "  --username <value>              Username for --webapi-auth password",
    "  --password <value>              Password for --webapi-auth password",
    "  --ticket <value>                SOTicket for --webapi-auth ticket",
    "  --token <value>                 Bearer token for --webapi-auth token",
    "  --app-token <value>             SO-AppToken header value",
    "  --associate-id <n>              Associate ID used for associate loader (default: 1)",
    "  --list-entities                 Print supported entity types",
    "  --all-examples                  Print one mapped example for each supported entity",
    "  --help, -h                      Show this help",
    "",
    "Supported entities:",
    `  ${SUPPORTED_ENTITY_TYPES.join(", ")}`
  ].join("\n");
}

function validateOptions(options: CliOptions): void {
  if (options.count < 1) {
    throw new Error(`Count must be greater than zero, got '${options.count}'.`);
  }

  if (!SUPPORTED_ENTITY_TYPES.includes(options.entityType as typeof SUPPORTED_ENTITY_TYPES[number])) {
    throw new Error(
      `Unsupported entity type '${options.entityType}'. Use --list-entities to see supported values.`
    );
  }

  if (options.source === "webapi" && !options.webApiBaseUrl) {
    throw new Error("--base-url is required when --source webapi is used.");
  }

  if (options.webApiAuth === "password" && (!options.username || !options.password)) {
    throw new Error("--username and --password are required when --webapi-auth password is used.");
  }

  if (options.webApiAuth === "ticket" && !options.ticket) {
    throw new Error("--ticket is required when --webapi-auth ticket is used.");
  }

  if (options.webApiAuth === "token" && !options.token) {
    throw new Error("--token is required when --webapi-auth token is used.");
  }
}

function loadEntities(options: CliOptions): Record<string, unknown>[] {
  if (options.inputPath) {
    const raw = readFileSync(options.inputPath, "utf8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      throw new Error("Input JSON must be an array of entities.");
    }

    return parsed as Record<string, unknown>[];
  }

  return createSampleEntities(options.entityType, options.count).map((entity) => entity.payload);
}

function configureWebApi(options: CliOptions): WebApiClient {
  if (!options.webApiBaseUrl) {
    throw new Error("--base-url is required for webapi configuration.");
  }

  const webApi = new WebApi(options.webApiBaseUrl);

  if (options.appToken) {
    webApi.applicationToken(options.appToken);
  }

  if (options.webApiAuth === "password") {
    webApi.authenticateWithPassword(options.username ?? "", options.password ?? "");
  }

  if (options.webApiAuth === "ticket") {
    webApi.authenticateWithTicket(options.ticket ?? "");
  }

  if (options.webApiAuth === "token") {
    webApi.authenticateWithToken(options.token ?? "");
  }

  return webApi;
}

async function loadWebApiEntity(entityType: string, webApi: WebApiClient, options: CliOptions, index: number): Promise<Record<string, unknown>> {
  switch (entityType) {
    case "associate": {
      return await webApi.getAssociateAgent().getAssociateAsync(options.associateId + index) as Record<string, unknown>;
    }
    case "appointment": {
      return await webApi.getAppointmentAgent().createDefaultAppointmentEntityAsync() as Record<string, unknown>;
    }
    case "contact": {
      return await webApi.getContactAgent().createDefaultContactEntityAsync() as Record<string, unknown>;
    }
    case "document": {
      return await webApi.getDocumentAgent().createDefaultDocumentEntityAsync() as Record<string, unknown>;
    }
    case "person": {
      return await webApi.getPersonAgent().createDefaultPersonEntityAsync() as Record<string, unknown>;
    }
    case "project": {
      return await webApi.getProjectAgent().createDefaultProjectEntityAsync() as Record<string, unknown>;
    }
    case "sale": {
      return await webApi.getSaleAgent().createDefaultSaleEntityAsync() as Record<string, unknown>;
    }
    case "selection": {
      return await webApi.getSelectionAgent().createDefaultSelectionEntityAsync() as Record<string, unknown>;
    }
    case "ticket": {
      return await webApi.getTicketAgent().createDefaultTicketEntityAsync() as Record<string, unknown>;
    }
    default: {
      throw new Error(`Unsupported webapi entity '${entityType}'.`);
    }
  }
}

async function loadWebApiEntities(options: CliOptions, entityType: string): Promise<Record<string, unknown>[]> {
  const webApi = configureWebApi(options);
  const entities: Record<string, unknown>[] = [];

  for (let index = 0; index < options.count; index += 1) {
    entities.push(await loadWebApiEntity(entityType, webApi, options, index));
  }

  return entities;
}

function buildResultsForMode(options: CliOptions, entityType: string, entities: Record<string, unknown>[]): Record<string, unknown> {
  const mapper = createDefaultMapper();
  const includeInsert = options.mode === "insert" || options.mode === "both";
  const includeUpsert = options.mode === "upsert" || options.mode === "both";
  const includePreview = options.output === "preview" || options.output === "both";
  const includePayload = options.output === "payload" || options.output === "both";

  const result: Record<string, unknown> = {
    entityType,
    inputEntityCount: entities.length
  };

  if (includeInsert) {
    const preview = mapper.mapEntities(entityType, entities, "insert");
    const payload = mapper.toInsertPayload(preview);
    result.insert = {
      ...(includePreview ? { preview } : {}),
      ...(includePayload ? { payload } : {})
    };
  }

  if (includeUpsert) {
    const preview = mapper.mapEntities(entityType, entities, "upsert");
    const payload = mapper.toUpsertPayload(preview);
    result.upsert = {
      ...(includePreview ? { preview } : {}),
      ...(includePayload ? { payload } : {})
    };
  }

  return result;
}

function printOrSummarize(output: Record<string, unknown>, options: CliOptions): void {
  if (options.print) {
    console.log(JSON.stringify(output, null, 2));
    return;
  }

  console.log(
    JSON.stringify(
      {
        message: "Mapping finished. Set --print true to dump full outputs.",
        source: options.source,
        entityType: options.entityType,
        mode: options.mode,
        output: options.output
      },
      null,
      2
    )
  );
}

async function main(argv: string[]): Promise<void> {
  const options = parseArgs(argv);

  if (options.showHelp) {
    console.log(usage());
    return;
  }

  if (options.listEntities) {
    console.log(SUPPORTED_ENTITY_TYPES.join("\n"));
    return;
  }

  if (options.allExamples) {
    const transformed: Record<string, unknown>[] = [];

    if (options.source === "generated") {
      const examples = createAllEntityExamples();
      for (const example of examples) {
        transformed.push({
          sampleName: example.name,
          ...buildResultsForMode(options, example.entityType, [example.payload])
        });
      }
    } else {
      const webApi = configureWebApi(options);
      for (const entityType of SUPPORTED_ENTITY_TYPES) {
        const entity = await loadWebApiEntity(entityType, webApi, options, 0);
        transformed.push({
          sampleName: `webapi-default-${entityType}`,
          ...buildResultsForMode(options, entityType, [entity])
        });
      }
    }

    printOrSummarize({
      options,
      results: transformed
    }, options);
    return;
  }

  validateOptions(options);

  const entities = options.source === "webapi"
    ? await loadWebApiEntities(options, options.entityType)
    : loadEntities(options);

  const output = {
    options,
    ...buildResultsForMode(options, options.entityType, entities)
  };

  printOrSummarize(output, options);
}

void main(process.argv.slice(2)).catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
