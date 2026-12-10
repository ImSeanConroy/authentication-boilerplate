import { vi } from "vitest";

type QueryType = "select" | "insert" | "update" | "delete";

export interface RecordedQuery {
  type: QueryType;
  calls: Array<[method: string, args: unknown[]]>;
}

const results: unknown[][] = [];
export const queries: RecordedQuery[] = [];

export const queueResults = (...next: unknown[][]) => {
  results.push(...next);
};

export const argsOf = (type: QueryType, method: string, index = 0) => {
  const query = queries.filter((q) => q.type === type)[index];
  if (!query) throw new Error(`mock-db: no ${type} query #${index}`);
  const call = query.calls.find(([name]) => name === method);
  if (!call) throw new Error(`mock-db: ${type} query #${index} never called .${method}()`);
  return call[1];
};

const createQuery = (type: QueryType) => (...args: unknown[]) => {
  const recorded: RecordedQuery = { type, calls: [[type, args]] };
  queries.push(recorded);

  const proxy: object = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "then") {
          return (resolve: (value: unknown) => void, reject: (err: unknown) => void) => {
            const next = results.shift();
            if (next === undefined) {
              reject(new Error(`mock-db: ${type} query awaited with no queued result`));
            } else {
              resolve(next);
            }
          };
        }
        return (...chainArgs: unknown[]) => {
          recorded.calls.push([String(prop), chainArgs]);
          return proxy;
        };
      },
    },
  );
  return proxy;
};

export const db = {
  select: vi.fn(createQuery("select")),
  insert: vi.fn(createQuery("insert")),
  update: vi.fn(createQuery("update")),
  delete: vi.fn(createQuery("delete")),
};

beforeEach(() => {
  results.length = 0;
  queries.length = 0;
  for (const [type, method] of Object.entries(db)) {
    method.mockImplementation(createQuery(type as QueryType));
  }
});

afterEach(() => {
  const left = results.length;
  results.length = 0;
  if (left > 0) throw new Error(`mock-db: ${left} queued result(s) were never used`);
});
