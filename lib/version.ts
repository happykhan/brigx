declare const __APP_VERSION__: string;
declare const __BUILD_COMMIT__: string | null;
export const APP_VERSION: string = __APP_VERSION__;
export const BUILD_COMMIT = __BUILD_COMMIT__;
export const BUILD_DESCRIPTION = `BRIGX v${APP_VERSION} (commit ${BUILD_COMMIT ?? 'unknown'})`;
