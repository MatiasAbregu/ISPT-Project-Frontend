import libraryToast from 'react-hot-toast';

const duplicateWindowMs = 3000;
const recentErrors = new Map();

const getErrorKey = (message, options) => {
    const text = typeof message === 'string'
        ? message.trim()
        : message instanceof Error ? message.message : null;
    if (!text) return null;

    return `${globalThis.location?.pathname ?? ''}:${options?.id ?? text}`;
};

const toast = new Proxy(libraryToast, {
    get(target, property) {
        if (property !== 'error') {
            const value = Reflect.get(target, property, target);
            return typeof value === 'function' ? value.bind(target) : value;
        }

        return (message, options) => {
            const now = Date.now();
            const key = getErrorKey(message, options);

            if (key) {
                const expiresAt = recentErrors.get(key) ?? 0;
                if (expiresAt > now) return `deduped-error:${key}`;

                recentErrors.set(key, now + duplicateWindowMs);
                for (const [existingKey, expiration] of recentErrors) {
                    if (expiration <= now) recentErrors.delete(existingKey);
                }

                return target.error(message, {
                    ...options,
                    id: options?.id ?? `global-error:${key}`
                });
            }

            return target.error(message, options);
        };
    }
});

export default toast;
