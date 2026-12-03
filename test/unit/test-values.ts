export class CustomError extends Error {
  public override name = 'CustomError';
}

export function createErrorWithThrowingMessage(): Error {
  const error = new Error('boom');
  Object.defineProperty(error, 'message', {
    get: () => {
      throw new Error('getter');
    },
  });
  return error;
}

export function createRevokedProxy(): object {
  const { proxy, revoke } = Proxy.revocable({}, {});
  revoke();
  return proxy;
}
