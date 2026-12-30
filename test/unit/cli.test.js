'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { resolveCli } = require('../../src/cli');
const { underline } = require('../../src/annotations');

const windows = (files, env, more = {}) => resolveCli({
    root: 'C:\\my app', env, exists: (p) => files.includes(p), platform: 'win32', ...more,
});
const XAMPP = 'C:\\xampp\\php\\php.exe';
const LOCAL = 'C:\\my app\\vendor\\bin\\luany';

test('Windows: the CLI of the project runs with the PHP of PATH, without a shell', () => {
    const cli = windows([LOCAL, 'D:\\php\\php.exe', XAMPP], { Path: 'C:\\Windows;D:\\php' });
    assert.deepStrictEqual([cli.file, cli.args, cli.shell], ['D:\\php\\php.exe', ['vendor/bin/luany'], false]);
});

test('Windows: XAMPP is used when PATH has no PHP, and its folder goes into PATH', () => {
    const cli = windows([LOCAL, XAMPP], { Path: 'C:\\Windows' });
    assert.strictEqual(cli.file, XAMPP);
    assert.strictEqual(cli.env.Path, 'C:\\xampp\\php;C:\\Windows');
    assert.strictEqual(cli.env.PATH, undefined);
});

test('Windows: a php.bat runs through the shell, quoted', () => {
    const bat = 'C:\\bin dir\\php.bat';
    const expected = [`"${bat}"`, ['vendor/bin/luany'], true];
    const onPath = windows([LOCAL, bat], { Path: 'C:\\bin dir' });
    const setting = windows([LOCAL, bat], { Path: '' }, { phpPath: bat });
    assert.deepStrictEqual([onPath.file, onPath.args, onPath.shell], expected);
    assert.deepStrictEqual([setting.file, setting.args, setting.shell], expected);
});

test('the phpPath setting wins', () => {
    assert.strictEqual(windows([LOCAL, XAMPP], { Path: '' }, { phpPath: 'E:\\php.exe' }).file, 'E:\\php.exe');
});

test('Windows: the global CLI is found on PATH or in the folder of Composer, and quoted for the shell', () => {
    const bat = 'C:\\Users\\A B\\AppData\\Roaming\\Composer\\vendor\\bin\\luany.bat';
    const cli = windows([XAMPP, bat], { Path: '', APPDATA: 'C:\\Users\\A B\\AppData\\Roaming' });
    assert.deepStrictEqual([cli.file, cli.shell], [`"${bat}"`, true]);
    assert.strictEqual(windows([XAMPP, 'D:\\bin\\luany.bat'], { Path: 'D:\\bin' }).file, '"D:\\bin\\luany.bat"');
});

test('a relative cliPath is a file of the project', () => {
    assert.strictEqual(windows([XAMPP, 'C:\\my app\\luany.bat'], { Path: '' }, { cliPath: 'luany.bat' }).file, '"C:\\my app\\luany.bat"');
});

test('says what is missing', () => {
    assert.deepStrictEqual(windows([LOCAL], { Path: '' }), { missing: 'php' });
    assert.deepStrictEqual(windows([XAMPP], { Path: '' }), { missing: 'cli' });
});

test('Linux and macOS: the project, then PATH', () => {
    const unix = (files) => resolveCli({ root: '/app', env: { PATH: '/usr/bin:/home/a/bin' }, exists: (p) => files.includes(p), platform: 'linux' });
    assert.deepStrictEqual(unix(['/usr/bin/php', '/app/vendor/bin/luany']).args, ['vendor/bin/luany']);
    assert.strictEqual(unix(['/usr/bin/php', '/home/a/bin/luany']).file, '/home/a/bin/luany');
    assert.deepStrictEqual(unix(['/usr/bin/php']), { missing: 'cli' });
});

test('underlines the directive, a word or the line', () => {
    assert.deepStrictEqual(underline('    @if($a)', 4), [4, 7]);
    assert.deepStrictEqual(underline('<p>{{ $a + }}</p>', 3), [3, 5]);
    assert.deepStrictEqual(underline('  some text  ', 0), [2, 11]);
    assert.deepStrictEqual(underline('', 0), [0, 1]);
});
