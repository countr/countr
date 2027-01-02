import { type ChatInputCommandInteraction, MessageFlags, type Snowflake } from "discord.js";
import { inspect } from "util";
import type { ChatInputCommand } from "../../commands/chatInput";
import type { GuildDocument } from "../../database/models/Guild";
import { docsUrl } from "../../constants/links";
import { countingChannelOptionName, resolveCountingChannel } from "../../utils/countingChannel";
import { legacyImportDefault } from "../../utils/import";
import commandsLogger from "../../utils/logger/commands";
import { setSafeTimeout } from "../../utils/safe";

const cooldowns = new Set<`${Snowflake}:${string}`>();

export default async function chatInputCommandHandler(interaction: ChatInputCommandInteraction<"cached">, document: GuildDocument): Promise<void> {
  const commandSegments = [
    interaction.commandName,
    interaction.options.getSubcommandGroup(false),
    interaction.options.getSubcommand(false),
  ].filter(Boolean);

  try {
    const command = await legacyImportDefault<ChatInputCommand>(require.resolve(`../../commands/chatInput/${commandSegments.join("/")}`));

    if (command.serverCooldown) {
      const key = `${interaction.guildId}:${commandSegments.join(" ")}` as const;
      if (cooldowns.has(key)) {
        return void interaction.reply({
          content: `♨ This command is on cooldown! Please wait <t:${Math.floor(Date.now() / 1000) + command.serverCooldown}:R> before using it again.`,
          flags: [MessageFlags.Ephemeral],
        });
      }
      cooldowns.add(key);
      void setSafeTimeout(() => void cooldowns.delete(key), command.serverCooldown * 1000);
    }

    const countingChannel = document.channels.get(interaction.channelId);
    if (command.disableInCountingChannel && countingChannel) {
      return void interaction.reply({
        content: "❌ This command is disabled in counting channels.",
        flags: [MessageFlags.Ephemeral],
      });
    }

    if (command.requireSelectedCountingChannel && document.channels.size === 0) {
      return void interaction.reply({
        content: `💥 No counting channel is set up in this server! Create a new one by using \`/channels new\` or link an existing one with \`/channels link\`. New to Countr? Check out the [documentation](<${docsUrl}>) to get started!`,
        flags: [MessageFlags.Ephemeral],
      });
    }

    const requestedChannelId = command.requireSelectedCountingChannel ? interaction.options.getString(countingChannelOptionName) : null;
    const selectedCountingChannel = resolveCountingChannel(document, interaction.channelId, requestedChannelId);

    if (command.requireSelectedCountingChannel && !selectedCountingChannel) {
      return void interaction.reply({
        content: requestedChannelId ? "❌ This channel isn't a configured counting channel." : `💥 This server has several counting channels. Run this command again with the \`${countingChannelOptionName}\` option.`,
        flags: [MessageFlags.Ephemeral],
      });
    }

    return await command.execute(interaction, Boolean(countingChannel), document, (selectedCountingChannel ?? [null, null]) as never);
  } catch (err) {
    commandsLogger.debug(`Failed to run interaction command /${commandSegments.join(" ")} on interaction ${interaction.id}, channel ${interaction.channelId}, guild ${interaction.guildId}, member ${interaction.user.id}: ${inspect(err)}`);
  }
}
