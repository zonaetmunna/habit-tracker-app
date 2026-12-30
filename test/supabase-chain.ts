// A stand-in for a supabase-js query builder: every method records its call and returns
// the builder, and awaiting it resolves to the given result.
export type Chain = { calls: [string, unknown[]][] } & Record<
  string,
  (...args: unknown[]) => Chain
>;

export function chain(result: { data?: unknown; error?: unknown } = {}): Chain {
  const calls: [string, unknown[]][] = [];
  const builder: Chain = new Proxy({} as Chain, {
    get(_target, prop) {
      if (prop === 'calls') return calls;
      if (prop === 'then') {
        return (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
          Promise.resolve({ data: null, error: null, ...result }).then(resolve, reject);
      }
      return (...args: unknown[]) => {
        calls.push([String(prop), args]);
        return builder;
      };
    },
  });
  return builder;
}

export const called = (c: Chain, method: string) =>
  c.calls.filter(([name]) => name === method).map(([, args]) => args);
