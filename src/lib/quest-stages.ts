type QuestOption = {
  id: string;
  label: string;
  answer: string;
  correct: boolean;
};

type QuestArtifact = {
  name: string;
  description: string;
};

type QuestTheme = {
  gradient: string;
  accent: string;
  icon: "blocks" | "shield" | "layers" | "cog";
};

type QuestVisual = {
  src: string;
  alt: string;
};

export type QuestStage = {
  id: string;
  title: string;
  concept: string;
  lore: string;
  question: string;
  options: QuestOption[];
  snippet: string;
  tip: string;
  challenge: string;
  knowledge: string[];
  logicFlow: string[];
  mentorPrompt: string;
  theme: QuestTheme;
  visual: QuestVisual;
  artifact: QuestArtifact;
  xp: number;
  badge: string;
  boss?: string;
};

export const questStages: QuestStage[] = [
  {
    id: "stage-1",
    title: "BaseModel Bootcamp",
    concept: "Model foundations",
    lore:
      "In the Atrium of Types, novice alchemists learn that Pydantic BaseModels are the vessels that keep malformed data at bay.",
    question: "Why do we subclass BaseModel when defining a Pydantic model?",
    options: [
      {
        id: "a",
        label: "To inherit validation, parsing, and helpful utilities from Pydantic",
        answer:
          "Exactly. BaseModel equips our class with type-aware validation, defaults, and serialization helpers.",
        correct: true,
      },
      {
        id: "b",
        label: "Because Python dataclasses require it",
        answer: "Dataclasses are separate from Pydantic and do not require BaseModel inheritance.",
        correct: false,
      },
      {
        id: "c",
        label: "It automatically makes HTTP requests",
        answer: "Networking is out of scope for BaseModel. It focuses on data modelling.",
        correct: false,
      },
    ],
    snippet: `from pydantic import BaseModel

class User(BaseModel):
    id: int
    email: str
    is_active: bool = True

user = User(id=1, email="leader@pydantic.dev")
print(user.model_dump())
`,
    tip: "BaseModel gives you validation, smart defaults, and JSON ready data out of the box.",
    challenge:
      "Transform an existing dataclass into a BaseModel and use model_validate to guard input coming from an API response.",
    knowledge: [
      "Subclass BaseModel to inherit validation, coercion, and serialization helpers without extra boilerplate.",
      "Each annotated attribute becomes a field with automatic type enforcement and default management.",
      "Use model_dump or model_dump_json once a model validates to broadcast clean data to your apps.",
    ],
    logicFlow: [
      "Collect raw payloads from forms, APIs, or CLIs as dictionaries.",
      "Instantiate a BaseModel to coerce types and raise ValidationError when data misbehaves.",
      "Export clean structures with model_dump / model_dump_json for downstream services.",
    ],
    mentorPrompt:
      "Respond with sections **Quick Win** and **Power Move**. Quick Win should outline the first two logic flow beats with a compact code snippet. Power Move should tie the artifact into an advanced content idea for creators. Keep it under 140 words and prefer short bullet lists.",
    theme: {
      gradient: "from-sky-500/50 via-cyan-500/40 to-emerald-500/50",
      accent: "border-sky-400/60",
      icon: "blocks",
    },
    visual: {
      src: "/stage-base-model.svg",
      alt: "Floating Pydantic BaseModel glyph stabilizing swirling data streams.",
    },
    artifact: {
      name: "Glyph of BaseModel",
      description: "A quick-reference sheet mapping common Python types to their Pydantic validation perks.",
    },
    xp: 120,
    badge: "Model Recruit",
  },
  {
    id: "stage-2",
    title: "Validation Forge",
    concept: "Runtime validation",
    lore:
      "Molten data flows through the Validation Forge. Smiths hammer it into shape, revealing every mismatch with searing clarity.",
    question: "What happens when incoming data does not match the annotated types?",
    options: [
      {
        id: "a",
        label: "Pydantic raises a ValidationError with rich context",
        answer:
          "Correct. ValidationError shows which fields failed and why, helping you debug fast.",
        correct: true,
      },
      {
        id: "b",
        label: "Values are silently coerced to strings",
        answer: "No silent casting here. Pydantic favours explicit validation failures.",
        correct: false,
      },
      {
        id: "c",
        label: "Invalid fields are ignored",
        answer: "Ignoring bad data risks hidden bugs. Pydantic never skips issues.",
        correct: false,
      },
    ],
    snippet: `from pydantic import BaseModel, ValidationError

class Inventory(BaseModel):
    quantity: int

try:
    Inventory(quantity="five")
except ValidationError as exc:
    print(exc.errors())
`,
    tip: "Use try/except blocks or .model_validate to capture ValidationError and respond gracefully.",
    challenge:
      "Craft a CLI that ingests JSON files, reports ValidationError summaries, and gracefully exits with actionable hints.",
    knowledge: [
      "ValidationError pinpoints the exact fields, input values, and messages that caused the failure.",
      "model_validate can be called from classmethods or domain services to unify validation logic.",
      "Well-structured error handling turns hard crashes into shareable developer experience moments.",
    ],
    logicFlow: [
      "Accept user or API input that may contain type mismatches.",
      "Wrap BaseModel instantiation in try/except to capture ValidationError.",
      "Surface human-friendly error paths to guide rapid fixes.",
    ],
    mentorPrompt:
      "Answer with **Quick Win** (teach how to surface the first and second logic flow steps with example console output) and **Power Move** (show how the artifact inspires an automation or dashboard). Cap the response at 140 words and keep the tone energetic.",
    theme: {
      gradient: "from-rose-500/50 via-amber-500/40 to-emerald-500/40",
      accent: "border-rose-400/60",
      icon: "shield",
    },
    visual: {
      src: "/stage-validation.svg",
      alt: "Forge hammers striking data ingots that glow with validation runes.",
    },
    artifact: {
      name: "Hammer of Exceptions",
      description: "Patterns for surfacing ValidationError details in user-friendly logs or UI toasts.",
    },
    xp: 200,
    badge: "Validation Smith",
  },
  {
    id: "stage-3",
    title: "Serializer Lab",
    concept: "Exporting data",
    lore:
      "The Serializer Lab distills structured payloads into crystalline JSON, ready to be shipped across realms without corruption.",
    question:
      "Which method should you use to convert a Pydantic model into JSON-ready primitives?",
    options: [
      {
        id: "a",
        label: "model_dump",
        answer:
          "Yes. model_dump returns dictionaries containing only standard Python data structures.",
        correct: true,
      },
      {
        id: "b",
        label: "model_fields",
        answer: "model_fields describes metadata, not data output.",
        correct: false,
      },
      {
        id: "c",
        label: "model_copy",
        answer: "model_copy duplicates the instance instead of exporting raw data.",
        correct: false,
      },
    ],
    snippet: `from pydantic import BaseModel

class Report(BaseModel):
    title: str
    score: float

report = Report(title="Quest Summary", score=98.5)
print(report.model_dump_json(indent=2))
`,
    tip: "Need JSON text? Reach for model_dump_json to produce ready-to-send strings.",
    challenge:
      "Design a response builder that uses model_dump with include/exclude to tailor payloads for admin vs public APIs.",
    knowledge: [
      "model_dump returns only Python-native types, making it perfect for caching or chaining into services.",
      "model_dump_json handles datetime and Decimal encoding for you using smart defaults.",
      "ConfigDict and custom encoders let you shape export rules without rewriting serialization code by hand.",
    ],
    logicFlow: [
      "Shape your BaseModel with precise field declarations and metadata.",
      "Use model_dump to derive Python-native structures for business logic.",
      "Serialize with model_dump_json for ready-to-share payloads.",
    ],
    mentorPrompt:
      "Answer with **Quick Win** (explain when to choose model_dump vs model_dump_json, referencing the three logic flow beats) and **Power Move** (suggest an advanced serialization technique anchored in the artifact). Encourage a teaching asset idea. 140 words max.",
    theme: {
      gradient: "from-violet-500/50 via-fuchsia-500/40 to-sky-500/40",
      accent: "border-violet-400/60",
      icon: "layers",
    },
    visual: {
      src: "/stage-serializer.svg",
      alt: "Crystal prisms refracting JSON light into structured layers.",
    },
    artifact: {
      name: "Prism of Serialization",
      description: "Recipes for combine model_dump, model_dump_json, and ConfigDict to fine tune exports.",
    },
    xp: 260,
    badge: "Serializer Alchemist",
  },
  {
    id: "stage-4",
    title: "Config Arena",
    concept: "Model configuration",
    lore:
      "High in the Config Arena, champions bend Pydantic to their will with aliases, frozen models, and smart defaults.",
    question: "How can you enable population by field aliases when creating models?",
    options: [
      {
        id: "a",
        label: "Set model_config = ConfigDict(populate_by_name=True)",
        answer:
          "Right on. ConfigDict in Pydantic v2 replaces class Config and controls model behaviour.",
        correct: true,
      },
      {
        id: "b",
        label: "Rename the __init__ method",
        answer: "There is no need to override __init__ for aliases.",
        correct: false,
      },
      {
        id: "c",
        label: "Wrap the model in dataclass",
        answer: "Dataclasses will not enable alias population for you.",
        correct: false,
      },
    ],
    snippet: `from pydantic import BaseModel, ConfigDict, Field

class Dataset(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    record_id: int = Field(alias="recordID")

payload = {"recordID": 42}
print(Dataset(**payload))
`,
    tip: "Aliases are perfect for bridging API payloads and Python naming conventions.",
    challenge:
      "Build a multi-language API client that relies on aliases and ser_json_timedelta to keep contracts consistent.",
    knowledge: [
      "ConfigDict replaces the legacy Config class and centralizes behaviour toggles like populate_by_name.",
  "Field(alias=\"...\") lets you load snake_case attributes from camelCase APIs without manual mapping.",
      "Model settings cascade, so you can create org-wide presets for retry, strictness, or instance reuse.",
    ],
    logicFlow: [
      "Define model_config to toggle Pydantic behaviours like alias population.",
      "Annotate fields with Field(alias=...) to accept multiple payload shapes.",
      "Instantiate models from external sources without sacrificing Pythonic naming.",
    ],
    mentorPrompt:
      "Deliver **Quick Win** (show how to combine the first two logic flow steps) and **Power Move** (reveal how the artifact helps teams govern large configs). Mention an idea for a visual aid or livestream demo. Limit to 150 words.",
    theme: {
      gradient: "from-emerald-500/50 via-cyan-500/40 to-amber-500/40",
      accent: "border-emerald-400/60",
      icon: "cog",
    },
    visual: {
      src: "/stage-config.svg",
      alt: "Arena console with rotating gears adjusting Pydantic configuration sigils.",
    },
    artifact: {
      name: "Standard of ConfigDict",
      description: "Toggle sheet covering populate_by_name, revalidate_instances, and str_to_lower metadata.",
    },
    xp: 320,
    badge: "Config Champion",
    boss: "Architect of Config",
  },
];
