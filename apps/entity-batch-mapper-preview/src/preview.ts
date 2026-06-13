import { createDefaultMapper } from "@superoffice/entity-batch-mapper";
import { createAllEntityExamples, createSampleEntities } from "@superoffice/entity-batch-mapper-test-data";
import { readFileSync } from "node:fs";

type OutputMode = "preview" | "payload" | "both";

type CliOptions = {
  entityType: string;
  count: number;
  mode: "insert" | "upsert";
  inputPath?: string;
  output: OutputMode;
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

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    entityType: "contact",
    count: 3,
    mode: "insert",
    output: "both",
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
      if (nextValue === "insert" || nextValue === "upsert") {
        options.mode = nextValue;
      }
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

    if (["--entity", "--entityType", "--count", "--mode", "--input", "--output"].includes(arg) && !nextValue) {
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
  if (positional[2] === "insert" || positional[2] === "upsert") {
    options.mode = positional[2];
  }

  return options;
}

function usage(): string {
  return [
    "Entity batch mapper preview",
    "",
    "Usage:",
    "  npm run preview -- --entity <type> --count <n> --mode <insert|upsert>",
    "  npm run preview -- <type> [count] [insert|upsert]",
    "",
    "Options:",
    "  --entity, --entityType <type>   Entity type to map",
    "  --count <n>                     Number of generated sample entities (default: 3)",
    "  --mode <insert|upsert>          Operation mode (default: insert)",
    "  --input <path>                  JSON file containing an array of entities",
    "  --output <preview|payload|both> Output section to print (default: both)",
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

function main(argv: string[]): void {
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
    const mapper = createDefaultMapper();
    const examples = createAllEntityExamples();

    const transformed = examples.map((example) => {
      const entities = [example.payload];
      const preview = mapper.mapEntities(example.entityType, entities, options.mode);
      const payload = options.mode === "insert"
        ? mapper.toInsertPayload(preview)
        : mapper.toUpsertPayload(preview);

      return {
        entityType: example.entityType,
        sampleName: example.name,
        inputEntityCount: entities.length,
        ...(options.output === "preview" ? { preview } : {}),
        ...(options.output === "payload" ? { payload } : {}),
        ...(options.output === "both" ? { preview, payload } : {}),
      };
    });

    console.log(JSON.stringify({
      options,
      results: transformed
    }, null, 2));
    return;
  }

  validateOptions(options);

  const mapper = createDefaultMapper();
  const entities = loadEntities(options);

  const preview = mapper.mapEntities(options.entityType, entities, options.mode);
  const payload = options.mode === "insert"
    ? mapper.toInsertPayload(preview)
    : mapper.toUpsertPayload(preview);

  const base = {
    options,
    inputEntityCount: entities.length
  };

  if (options.output === "preview") {
    console.log(JSON.stringify({ ...base, preview }, null, 2));
    return;
  }

  if (options.output === "payload") {
    console.log(JSON.stringify({ ...base, payload }, null, 2));
    return;
  }

  console.log(JSON.stringify({
    ...base,
    preview,
    payload
  }, null, 2));
}

try {
  main(process.argv.slice(2));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
}
