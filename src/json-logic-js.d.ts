declare module 'json-logic-js' {
  interface JsonLogic {
    apply(rule: unknown, data?: unknown): unknown;
    truthy(value: unknown): boolean;
  }
  const jsonLogic: JsonLogic;
  export default jsonLogic;
}
