import type { ApplicationCommandOptionChoiceData, AutocompleteInteraction } from "discord.js";
import type { ChatInputCommand } from "../../commands/chatInput";
import type { Autocomplete } from "../../constants/autocompletes";
import type { GuildDocument } from "../../database/models/Guild";
import countingChannels from "../../constants/autocompletes/countingChannels";
import { countingChannelOptionName, resolveCountingChannel } from "../../utils/countingChannel";
import { legacyImportDefault } from "../../utils/import";

export default async function autocompleteHandler(interaction: AutocompleteInteraction<"cached">, document: GuildDocument): Promise<void> {
  const path = [interaction.commandName, interaction.options.getSubcommandGroup(false), interaction.options.getSubcommand(false)].filter(Boolean);

  const command = await legacyImportDefault<ChatInputCommand>(require.resolve(`../../commands/chatInput/${path.join("/")}`)).catch(() => null);
  if (!command) return;

  const autocompletes = command.autocompletes ?? {};
  const { name, value } = interaction.options.getFocused(true);
  const autocomplete = name === countingChannelOptionName ? countingChannels : autocompletes[name];
  if (!autocomplete) return;

  return runAutocomplete(value, autocomplete, interaction, document).then(choices => interaction.respond(choices));
}

async function runAutocomplete(value: boolean | number | string, autocomplete: Autocomplete, interaction: AutocompleteInteraction<"cached">, document: GuildDocument): Promise<ApplicationCommandOptionChoiceData[]> {
  const selectedCountingChannel = resolveCountingChannel(document, interaction.channelId, interaction.options.getString(countingChannelOptionName));

  if (autocomplete.requireSelectedCountingChannel) {
    if (!selectedCountingChannel) return [{ name: `Fill in the "${countingChannelOptionName}" option first.`, value: "NO_COUNTING_CHANNEL_SELECTED" }];
    return autocomplete.execute(value, interaction, document, selectedCountingChannel);
  }

  return autocomplete.execute(value, interaction, document, (selectedCountingChannel ?? [null, null]) as never);
}
