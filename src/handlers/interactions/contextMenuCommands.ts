import type { ContextMenuCommandInteraction } from "discord.js";
import { ApplicationCommandType, MessageFlags } from "discord.js";
import { inspect } from "util";
import type { ContextMenuCommand } from "../../commands/menu";
import type { GuildDocument } from "../../database/models/Guild";
import { docsUrl } from "../../constants/links";
import { resolveCountingChannel } from "../../utils/countingChannel";
import { legacyImportDefault } from "../../utils/import";
import commandsLogger from "../../utils/logger/commands";

export default async function contextMenuCommandHandler(interaction: ContextMenuCommandInteraction<"cached">, document: GuildDocument): Promise<void> {
  try {
    const command = await legacyImportDefault<ContextMenuCommand>(require.resolve(`../../commands/menu/${interaction.commandName}`));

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

    const selectedCountingChannel = resolveCountingChannel(document, interaction.channelId);

    if (command.requireSelectedCountingChannel && !selectedCountingChannel) {
      return void interaction.reply({
        content: "💥 This server has several counting channels. Run this command from inside one of them.",
        flags: [MessageFlags.Ephemeral],
      });
    }

    if (command.type === ApplicationCommandType.Message && interaction.isMessageContextMenuCommand()) {
      const target = await interaction.channel?.messages.fetch(interaction.targetId).catch(() => null);
      if (!target) return;
      return await command.execute(interaction, Boolean(countingChannel), target, document, (selectedCountingChannel ?? [null, null]) as never);
    }

    if (command.type === ApplicationCommandType.User && interaction.isUserContextMenuCommand()) {
      const target = await interaction.guild.members.fetch(interaction.targetId).catch(() => null);
      if (!target) return;
      return await command.execute(interaction, Boolean(countingChannel), target, document, (selectedCountingChannel ?? [null, null]) as never);
    }
  } catch (err) {
    commandsLogger.debug(`Failed to run interaction command $${interaction.commandName} on interaction ${interaction.id}, channel ${interaction.channelId}, guild ${interaction.guildId}, member ${interaction.user.id}: ${inspect(err)}`);
  }
}
