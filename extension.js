'use strict';

const vscode = require('vscode');
const cp = require('child_process');
const fs = require('fs');
const path = require('path');
const { parseAnnotations, findProjectRoot, underline } = require('./src/annotations');
const { resolveCli } = require('./src/cli');

/**
 * Luany LTE — editor diagnostics.
 *
 * On open / save of a .lte file, runs `luany view:check --format=github` in
 * the project and shows every structural or PHP syntax error at its exact
 * line and column (also in the Problems panel). Requires luany/cli >= 1.4.
 */

let collection;
let output;
const timers = new Map();
const running = new Set();
const pending = new Set();
const warnedMissing = new Set();
let warnedFailure = false;

function activate(context) {
    collection = vscode.languages.createDiagnosticCollection('lte');
    output = vscode.window.createOutputChannel('Luany LTE');
    context.subscriptions.push(collection, output);

    const schedule = (document) => {
        if (document.languageId !== 'lte' || document.uri.scheme !== 'file' || !enabled()) {
            return;
        }
        const root = findProjectRoot(path.dirname(document.uri.fsPath), (p) => fs.existsSync(p));
        if (root) {
            debounce(root, () => validate(root));
        }
    };

    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(schedule),
        vscode.workspace.onDidOpenTextDocument(schedule),
        vscode.commands.registerCommand('luanyLte.validateViews', () => {
            const editor = vscode.window.activeTextEditor;
            const start = editor ? path.dirname(editor.document.uri.fsPath)
                : vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
            const root = start ? findProjectRoot(start, (p) => fs.existsSync(p)) : null;
            if (!root) {
                vscode.window.showWarningMessage('Luany LTE: no Luany project found for the current file.');
                return;
            }
            validate(root, true);
        }),
        vscode.workspace.onDidChangeConfiguration((event) => {
            if (event.affectsConfiguration('luanyLte.validate.enabled') && !enabled()) {
                collection.clear();
            }
        }),
    );

    vscode.workspace.textDocuments.forEach(schedule);
}

function enabled() {
    return vscode.workspace.getConfiguration('luanyLte').get('validate.enabled', true);
}

function debounce(key, fn) {
    clearTimeout(timers.get(key));
    timers.set(key, setTimeout(() => {
        timers.delete(key);
        fn();
    }, 300));
}

const MISSING = {
    php: {
        message: 'Luany LTE: PHP was not found, so .lte files are not checked. Set the path of your php executable, for example C:\\xampp\\php\\php.exe.',
        setting: 'luanyLte.phpPath',
    },
    cli: {
        message: 'Luany LTE: the Luany CLI was not found, so .lte files are not checked. Install it with "composer global require luany/cli", or set its path.',
        setting: 'luanyLte.cliPath',
    },
};

/** Say once (always for the command) that PHP or the CLI is missing, with a button to the setting. */
function warnMissing(what, manual) {
    const { message, setting } = MISSING[what];
    output.appendLine(`[view:check] ${message}`);
    if (warnedMissing.has(what) && !manual) {
        return;
    }
    warnedMissing.add(what);
    vscode.window.showWarningMessage(message, 'Open Settings').then((choice) => {
        if (choice) {
            vscode.commands.executeCommand('workbench.action.openSettings', setting);
        }
    });
}

function validate(root, manual = false) {
    if (running.has(root)) {
        pending.add(root);   // re-run once the current check finishes
        return;
    }

    const config = vscode.workspace.getConfiguration('luanyLte');
    const cli = resolveCli({
        root,
        cliPath: config.get('cliPath', '').trim(),
        phpPath: config.get('phpPath', '').trim(),
        env: process.env,
        exists: (p) => fs.existsSync(p),
        platform: process.platform,
    });
    if (cli.missing) {
        warnMissing(cli.missing, manual);
        return;
    }

    running.add(root);
    const fullArgs = [...cli.args, 'view:check', '--format=github'];
    if (!config.get('validate.bootApp', false)) {
        fullArgs.push('--no-app');
    }

    const done = (error, stdout, stderr) => {
        running.delete(root);
        if (pending.delete(root)) {
            debounce(root, () => validate(root));
        }

        if (error && error.code === 'ENOENT') {
            warnMissing(cli.args.length > 0 ? 'php' : 'cli', manual);
            return;
        }

        const problems = parseAnnotations(stdout, root);

        // A failure without annotations is not "no problems": keep the current
        // diagnostics and say why (old CLI, broken app bootstrap, timeout…).
        if (error && problems.length === 0) {
            const detail = String(stderr || stdout || error.message).replace(/\x1b\[[0-9;]*m/g, '').trim();
            output.appendLine(`[view:check] exit ${error.code ?? error.signal}: ${detail}`);
            if (/format|not defined|does not exist/i.test(detail)) {
                output.appendLine('[view:check] Editor diagnostics need luany/cli >= 1.4 — run "composer global update luany/cli".');
            }
            if (manual || !warnedFailure) {
                warnedFailure = true;
                vscode.window.showWarningMessage(`Luany LTE: .lte files are not checked. ${detail.split('\n')[0].replace(/^✗\s*/, '')}`);
            }
            return;
        }

        output.appendLine(`[view:check] ${root}: ${problems.length} problem(s)`);

        // Replace this project's diagnostics.
        collection.forEach((uri) => {
            if (uri.fsPath.startsWith(root + path.sep)) {
                collection.delete(uri);
            }
        });

        const byFile = new Map();
        const lines = new Map();   // file → its lines
        for (const p of problems) {
            const line = p.line - 1;
            if (!lines.has(p.file)) {
                lines.set(p.file, fs.existsSync(p.file) ? fs.readFileSync(p.file, 'utf8').split(/\r?\n/) : []);
            }
            const [start, end] = underline(lines.get(p.file)[line] || '', p.column - 1);
            const diagnostic = new vscode.Diagnostic(
                new vscode.Range(line, start, line, end),
                p.message,
                vscode.DiagnosticSeverity.Error
            );
            diagnostic.source = 'luany view:check';
            if (!byFile.has(p.file)) {
                byFile.set(p.file, []);
            }
            byFile.get(p.file).push(diagnostic);
        }

        for (const [filePath, diagnostics] of byFile) {
            collection.set(vscode.Uri.file(filePath), diagnostics);
        }

        if (manual) {
            vscode.window.setStatusBarMessage(
                problems.length === 0 ? 'Luany LTE: all views OK' : `Luany LTE: ${problems.length} problem(s)`,
                4000
            );
        }
    };

    try {
        cp.execFile(cli.file, fullArgs, {
            cwd: root,
            timeout: 30000,
            windowsHide: true,
            shell: cli.shell,
            env: { ...cli.env, NO_COLOR: '1' },
        }, done);
    } catch (error) {
        done(error, '', '');   // some errors are thrown, not given to the callback
    }
}

function deactivate() {
    for (const t of timers.values()) {
        clearTimeout(t);
    }
}

module.exports = { activate, deactivate };
