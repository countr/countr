import type { CategoryChannel } from "discord.js";
import { matchSorter } from "match-sorter";
import type { Autocomplete } from ".";
import type { CountingChannelAllowedChannelType, CountingChannelRootChannel } from "../discord";
import { fitText } from "../../utils/text";

const autocomplete: Autocomplete = {
  execute(query, interaction, document) {
    const search = String(query);

    const countingChannels = Array.from(document.channels.entries());
    if (!countingChannels.length) {
      return [
        { name: "No counting channels are configured in this server! Create one using the \"/channels new\" command.", value: "no-channel-configured" },
        { name: "If you already have a counting channel, link it with the \"/channels link\" command.", value: "no-channel-configured" },
      ];
    }

    const countingChannelsFilteredAndSortedByRelevance = matchSorter(countingChannels.map(([id, countingChannel]) => {
      const channel = interaction.guild.channels.resolve(id) as CountingChannelAllowedChannelType | null;
      return {
        id,
        name: channel?.name,
        nameExtended: channel?.name && `#${channel.name}`,
        parent: (countingChannel.isThread ? channel?.parent?.parent : channel?.parent as CategoryChannel | null) ?? null,
        root: (countingChannel.isThread ? channel?.parent as CountingChannelRootChannel | null : null) ?? null,
        type: countingChannel.type,
      };
    }), search, { keys: ["id", "name", "nameExtended", "type"] });

    return countingChannelsFilteredAndSortedByRelevance.map(({ id, name, parent, root, type }) => ({
      name: fitText([
        name ? `#${name} (${id})` : `Channel not found (${id})`,
        `of ${type.charAt(0).toUpperCase()}${type.slice(1)} type`,
        root && `thread in #${root.name}`,
        parent && `within "${parent.name}" category`,
      ].filter(Boolean).join(", "), 100),
      value: id,
    }));
  },
};

export default { ...autocomplete } as const;
