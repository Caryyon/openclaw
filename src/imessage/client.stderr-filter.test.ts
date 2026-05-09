import { beforeEach, describe, expect, it, vi } from "vitest";
import { IMessageRpcClient } from "./client.js";

describe("IMessageRpcClient stderr filtering (issue #79610)", () => {
  let client: IMessageRpcClient;
  let errorMock: ReturnType<typeof vi.fn>;
  let debugMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    errorMock = vi.fn();
    debugMock = vi.fn();

    client = new IMessageRpcClient({
      runtime: {
        error: errorMock,
        debug: debugMock,
      } as unknown as Parameters<typeof IMessageRpcClient>[0]["runtime"],
    });
  });

  it("identifies AddressBook group reconciliation as benign", () => {
    const line =
      "Could not fetch group for change type 1 with identifier 3583E33F-0B07-4CAF-AFC2-B2574B21D843:ABGroup";
    expect((client as any).isBenignAppleStderr(line)).toBe(true);
  });

  it("identifies AddressBook record noise as benign", () => {
    const line = "ABRecordCreateInSource: failed to create record";
    expect((client as any).isBenignAppleStderr(line)).toBe(true);
  });

  it("does not flag genuine imsg errors as benign", () => {
    const line = "imsg: unhandled exception in RPC handler";
    expect((client as any).isBenignAppleStderr(line)).toBe(false);
  });

  it("does not flag JSON parse errors as benign", () => {
    const line = "imsg rpc: failed to parse {invalid json}";
    expect((client as any).isBenignAppleStderr(line)).toBe(false);
  });

  it("does not flag connection errors as benign", () => {
    const line = "imsg rpc exited (signal SIGTERM)";
    expect((client as any).isBenignAppleStderr(line)).toBe(false);
  });
});
