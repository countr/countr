import { ApplicationCommandOptionType, type Snowflake } from "discord.js";
import type { ChatInputCommand } from "../commands/chatInput";
import type { CountingChannelSchema, GuildDocument } from "../database/models/Guild";

export const countingChannelOptionName = "of";

export function getCommandOptions(command: ChatInputCommand): ChatInputCommand["options"] {
  if (!command.requireSelectedCountingChannel) return command.options;

  // other autocompletes need to know the counting channel, so it has to be filled in first
  const required = Object.values(command.autocompletes ?? {}).some(autocomplete => autocomplete.requireSelectedCountingChannel);
  const countingChannelOption = {
    type: ApplicationCommandOptionType.String,
    name: countingChannelOptionName,
    description: "The counting channel to run this command on",
    required,
    autocomplete: true,
  } as const;

  // required options must come before optional ones
  const options = command.options ?? [];
  return required ? [countingChannelOption, ...options] : [...options, countingChannelOption];
}

export function resolveCountingChannel(document: GuildDocument, currentChannelId: Snowflake, requestedChannelId?: null | Snowflake): [Snowflake, CountingChannelSchema] | null {
  const channelId = requestedChannelId ?? currentChannelId;
  const countingChannel = document.channels.get(channelId);
  if (countingChannel) return [channelId, countingChannel];

  return requestedChannelId ? null : document.getDefaultCountingChannel();
}
