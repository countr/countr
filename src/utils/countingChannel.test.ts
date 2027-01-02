import type { ChatInputCommand } from "../commands/chatInput";
import type { GuildDocument } from "../database/models/Guild";
import { countingChannelOptionName, getCommandOptions, resolveCountingChannel } from "./countingChannel";

function createDocument(...ids: string[]): GuildDocument {
  const channels = new Map(ids.map(id => [id, { id }]));
  return {
    channels,
    getDefaultCountingChannel: () => channels.size === 1 ? Array.from(channels)[0]! : null,
  } as unknown as GuildDocument;
}

describe("resolveCountingChannel", () => {
  const document = createDocument("1", "2");

  it("prefers the requested channel over the current one", () => {
    expect(resolveCountingChannel(document, "1", "2")?.[0]).toBe("2");
  });

  it("falls back to the current channel, then to the only configured channel", () => {
    expect(resolveCountingChannel(document, "2")?.[0]).toBe("2");
    expect(resolveCountingChannel(createDocument("1"), "9")?.[0]).toBe("1");
    expect(resolveCountingChannel(document, "9")).toBeNull();
  });

  it("does not fall back when the requested channel is not configured", () => {
    expect(resolveCountingChannel(document, "1", "9")).toBeNull();
    expect(resolveCountingChannel(createDocument("1"), "1", "9")).toBeNull();
  });
});

describe("getCommandOptions", () => {
  const option = { name: "other", required: true };
  const names = (command: object) => getCommandOptions(command as ChatInputCommand)?.map(({ name }) => name);

  it("appends an optional counting channel option", () => {
    expect(names({ requireSelectedCountingChannel: true, options: [option] })).toStrictEqual(["other", countingChannelOptionName]);
  });

  it("puts a required counting channel option first when another autocomplete depends on it", () => {
    const command = { requireSelectedCountingChannel: true, options: [option], autocompletes: { other: { requireSelectedCountingChannel: true } } };
    expect(names(command)).toStrictEqual([countingChannelOptionName, "other"]);
    expect(getCommandOptions(command as unknown as ChatInputCommand)?.[0]).toMatchObject({ required: true });
  });

  it("leaves other commands untouched", () => {
    expect(names({ options: [option] })).toStrictEqual(["other"]);
  });
});
