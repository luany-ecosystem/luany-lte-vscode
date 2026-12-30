'use strict';

const path = require('path');

/** Places where PHP and the global CLI usually are on Windows when PATH does not have them. */
const WINDOWS_PHP = ['C:\\xampp\\php\\php.exe'];

/** The value of PATH, whatever its case (Windows calls it "Path"). */
function pathKey(env) {
    return Object.keys(env).find((k) => k.toLowerCase() === 'path') || 'PATH';
}

/**
 * Full path of a program on PATH, or null.
 *
 * @param {string} name
 * @param {{env: object, exists: (p: string) => boolean, platform: string}} sys
 */
function which(name, { env, exists, platform }) {
    const win = platform === 'win32';
    const p = win ? path.win32 : path.posix;
    const extensions = win ? ['.exe', '.bat', '.cmd'] : [''];
    for (const dir of String(env[pathKey(env)] || '').split(win ? ';' : ':')) {
        for (const extension of dir.trim() === '' ? [] : extensions) {
            const file = p.join(dir.trim().replace(/^"|"$/g, ''), name + extension);
            if (exists(file)) {
                return file;
            }
        }
    }
    return null;
}

/**
 * How to run the CLI in a project: {file, args, env, shell}, or {missing: 'php' | 'cli'}.
 *
 * The CLI: the cliPath setting, the one of the project, the global one.
 * PHP: the phpPath setting, PATH, XAMPP. Its folder goes first in the PATH of
 * the process, so luany.bat finds it too.
 *
 * @param {{root: string, cliPath?: string, phpPath?: string, env: object, exists: (p: string) => boolean, platform: string}} o
 */
function resolveCli({ root, cliPath = '', phpPath = '', env, exists, platform }) {
    const win = platform === 'win32';
    const p = win ? path.win32 : path.posix;
    const sys = { env, exists, platform };
    const php = phpPath || which('php', sys) || (win ? WINDOWS_PHP.find(exists) : null) || null;

    const childEnv = { ...env };
    if (php && p.isAbsolute(php)) {
        const key = pathKey(env);
        childEnv[key] = p.dirname(php) + (win ? ';' : ':') + (env[key] || '');
    }
    // A .bat or .cmd only runs through the shell, which needs the quotes.
    const run = (file) => win && !/\.exe$/i.test(file)
        ? { file: `"${file}"`, args: [], env: childEnv, shell: true }
        : { file, args: [], env: childEnv, shell: false };

    if (cliPath) {
        const inProject = p.join(root, cliPath);
        const file = !p.isAbsolute(cliPath) && exists(inProject) ? inProject : cliPath;
        return win && !php ? { missing: 'php' } : run(file);
    }
    if (exists(p.join(root, 'vendor', 'bin', 'luany'))) {
        // Relative to the project, where the command runs.
        return php ? { file: php, args: ['vendor/bin/luany'], env: childEnv, shell: false } : { missing: 'php' };
    }

    const global = which('luany', sys)
        || (win && env.APPDATA ? [p.join(env.APPDATA, 'Composer', 'vendor', 'bin', 'luany.bat')].find(exists) : null);
    if (!global) {
        return { missing: 'cli' };
    }
    return php ? run(global) : { missing: 'php' };
}

module.exports = { resolveCli, which };
