import fs from "fs";
import { app, LayerCommand } from "./utils";

const INDENT = "    ";
const INLINE_WIDTH = 110;
const hyperModifiers = [
  "left_shift",
  "left_command",
  "left_control",
  "left_option",
] as const;
const hyperKey = {
  key_code: "left_shift",
  modifiers: ["left_command", "left_control", "left_option"],
} as const;

function hyperManipulator(
  keyCode: string,
  description: string,
  to: LayerCommand["to"]
) {
  return {
    description,
    from: {
      key_code: keyCode,
      modifiers: {
        mandatory: [...hyperModifiers],
      },
    },
    to,
    type: "basic",
  };
}

function hyperApp(keyCode: string, appName: string) {
  return hyperManipulator(
    keyCode,
    `Change ${keyCode} to ${appName}`,
    app(appName).to
  );
}

function swapCommandAndOption(extraMappings: any[] = []) {
  return [
    {
      from: { key_code: "left_command" },
      to: [{ key_code: "left_option" }],
    },
    {
      from: { key_code: "left_option" },
      to: [{ key_code: "left_command" }],
    },
    ...extraMappings,
    {
      from: { key_code: "right_option" },
      to: [{ key_code: "right_command" }],
    },
  ];
}

const config = {
  profiles: [
    {
      complex_modifications: {
        parameters: {
          "basic.to_if_held_down_threshold_milliseconds": 0,
        },
        rules: [
          {
            manipulators: [
              {
                description:
                  "Change caps_lock to command+control+option+shift.",
                from: {
                  key_code: "caps_lock",
                  modifiers: { optional: ["any"] },
                },
                to_if_alone: [{ key_code: "escape" }],
                to_if_held_down: [hyperKey],
                type: "basic",
              },
            ],
          },
          {
            manipulators: [
              hyperManipulator("spacebar", "hyper space to control b for tmux", [
                {
                  key_code: "b",
                  modifiers: ["left_control"],
                },
              ]),
              ...(
                [
                  ["s", "Slack"],
                  ["t", "Omnifocus"],
                  ["v", "Cursor"],
                  ["x", "ChatGPT Atlas (Beta)"],
                  ["z", "Chromium"],
                  ["b", "Safari"],
                  ["c", "Google Chrome"],
                  ["d", "Dash"],
                  ["f", "Figma"],
                  ["i", "Obsidian"],
                  ["m", "Spotify"],
                  ["n", "Notion"],
                  ["o", "Omnifocus"],
                ] as const
              ).map(([keyCode, appName]) => hyperApp(keyCode, appName)),
              hyperManipulator("j", "Hyper j to hide", [
                {
                  key_code: "h",
                  modifiers: ["left_command"],
                },
              ]),
            ],
          },
          {
            enabled: false,
            manipulators: [
              {
                description: "buggy (swallows spaces): Held down spacebar to hyper key",
                from: {
                  key_code: "spacebar",
                  modifiers: { optional: ["any"] },
                },
                parameters: {
                  "basic.to_delayed_action_delay_milliseconds": 150,
                  "basic.to_if_alone_timeout_milliseconds": 100,
                  "basic.to_if_held_down_threshold_milliseconds": 150,
                },
                to_if_alone: [
                  {
                    halt: true,
                    key_code: "spacebar",
                  },
                ],
                to_if_held_down: [hyperKey],
                type: "basic",
              },
            ],
          },
        ],
      },
      devices: [
        {
          identifiers: {
            is_keyboard: true,
            product_id: 50475,
            vendor_id: 1133,
          },
          ignore: true,
        },
        {
          identifiers: {
            is_keyboard: true,
            product_id: 34304,
            vendor_id: 1452,
          },
          ignore: true,
        },
        {
          identifiers: {
            is_keyboard: true,
            product_id: 1957,
            vendor_id: 1118,
          },
          simple_modifications: swapCommandAndOption(),
        },
        {
          identifiers: {
            is_keyboard: true,
            product_id: 1957,
            vendor_id: 14145,
          },
          simple_modifications: swapCommandAndOption(),
        },
        {
          identifiers: {
            is_keyboard: true,
            is_pointing_device: true,
            product_id: 4097,
            vendor_id: 10730,
          },
          ignore: false,
          simple_modifications: swapCommandAndOption(),
        },
        {
          identifiers: {
            is_keyboard: true,
            product_id: 258,
            vendor_id: 10730,
          },
          simple_modifications: swapCommandAndOption([
            {
              from: { key_code: "print_screen" },
              to: [{ key_code: "scroll_lock" }],
            },
          ]),
        },
        {
          identifiers: {
            is_pointing_device: true,
            product_id: 32980,
            vendor_id: 1149,
          },
          ignore: false,
          mouse_flip_vertical_wheel: true,
          simple_modifications: [
            {
              from: { pointing_button: "button4" },
              to: [{ pointing_button: "button3" }],
            },
          ],
        },
      ],
      name: "Default profile",
      selected: true,
      simple_modifications: [
        {
          from: { key_code: "application" },
          to: [hyperKey],
        },
        {
          from: { key_code: "disabled_for_more_complex_rule_caps_lock" },
          to: [{ key_code: "escape" }],
        },
        {
          from: { key_code: "f6" },
          to: [{ key_code: "vk_none" }],
        },
        {
          from: {
            key_code: "j",
            modifiers: {
              mandatory: ["left_option"],
              optional: [],
            },
          },
          to: [
            {
              key_code: "down_arrow",
              modifiers: ["left_option"],
            },
          ],
        },
        {
          from: {
            key_code: "k",
            modifiers: {
              mandatory: ["left_option"],
              optional: [],
            },
          },
          to: [
            {
              key_code: "up_arrow",
              modifiers: ["left_option"],
            },
          ],
        },
        {
          from: { key_code: "right_control" },
          to: [hyperKey],
        },
        {
          from: { key_code: "right_option" },
          to: [hyperKey],
        },
      ],
      virtual_hid_keyboard: { keyboard_type_v2: "ansi" },
    },
  ],
};

function formatJson(value: unknown, level = 0): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return formatArray(value, level);
  }

  return formatObject(value as Record<string, unknown>, level);
}

function formatArray(value: unknown[], level: number): string {
  if (value.length === 0) {
    return "[]";
  }

  if (shouldInlineArray(value)) {
    const inline = formatInline(value);
    if (inline.length <= INLINE_WIDTH) {
      return inline;
    }
  }

  const nextIndent = INDENT.repeat(level + 1);
  const currentIndent = INDENT.repeat(level);

  return [
    "[",
    value.map((entry) => `${nextIndent}${formatJson(entry, level + 1)}`).join(",\n"),
    `${currentIndent}]`,
  ].join("\n");
}

function formatObject(value: Record<string, unknown>, level: number): string {
  const entries = Object.entries(value);

  if (entries.length === 0) {
    return "{}";
  }

  if (shouldInlineObject(value)) {
    const inline = formatInline(value);
    if (inline.length <= INLINE_WIDTH) {
      return inline;
    }
  }

  const nextIndent = INDENT.repeat(level + 1);
  const currentIndent = INDENT.repeat(level);

  return [
    "{",
    entries
      .map(
        ([key, entryValue]) =>
          `${nextIndent}${JSON.stringify(key)}: ${formatJson(entryValue, level + 1)}`
      )
      .join(",\n"),
    `${currentIndent}}`,
  ].join("\n");
}

function shouldInlineArray(value: unknown[]): boolean {
  if (value.every(isPrimitiveLike)) {
    return true;
  }

  return value.length === 1 && isSimpleObject(value[0]);
}

function shouldInlineObject(value: Record<string, unknown>): boolean {
  const entries = Object.entries(value);

  if (entries.some(([key]) => key === "halt")) {
    return false;
  }

  if (entries.length === 1) {
    return isSinglePropertyInlineValue(entries[0][1]);
  }

  if (entries.length > 2) {
    return false;
  }

  return entries.every(([, entryValue]) => isPrimitiveLike(entryValue));
}

function isSinglePropertyInlineValue(value: unknown): boolean {
  if (isPrimitiveLike(value) || isPrimitiveArray(value)) {
    return true;
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const entries = Object.entries(value as Record<string, unknown>);
  return (
    entries.length === 1 &&
    entries.every(([, entryValue]) => isSinglePropertyInlineValue(entryValue))
  );
}

function isSimpleObject(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.some(([key]) => key === "halt")) {
    return false;
  }

  return entries.every(([, entryValue]) => isPrimitiveLike(entryValue));
}

function isPrimitiveArray(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.every(isPrimitiveLike);
}

function isPrimitiveLike(value: unknown): boolean {
  return value === null || typeof value !== "object";
}

function formatInline(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map((entry) => formatInline(entry)).join(", ")}]`;
  }

  const entries = Object.entries(value as Record<string, unknown>);
  return `{ ${entries
    .map(([key, entryValue]) => `${JSON.stringify(key)}: ${formatInline(entryValue)}`)
    .join(", ")} }`;
}

fs.writeFileSync("karabiner.json", formatJson(config));
