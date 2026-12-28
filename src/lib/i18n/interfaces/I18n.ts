import type { messageKeys } from "../messages/en";

/** Every sentence the library can show, in its English source form. */
export type MessageKey = (typeof messageKeys)[number];

/** Replacement wording for any subset of the library's sentences. */
export type MessageOverrides = Partial<Record<MessageKey, string>>;

export type TranslateParams = Record<string, string | number>;

export type Translate = (key: MessageKey, params?: TranslateParams) => string;
