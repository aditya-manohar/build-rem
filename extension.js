const vscode = require('vscode');

function activate(context) {
	console.log('Build Reminder Extension active');

	let lastCursorPos = null;
	let checkTimer = null;

	// Track cursor movement
	vscode.window.onDidChangeTextEditorSelection(e => {
		lastCursorPos = e.selections[0]; // update last cursor position
		if (checkTimer) {
			clearTimeout(checkTimer); // reset timer on cursor move
			checkTimer = null;
		}
	});

	// Track relevant file saves
	vscode.workspace.onDidSaveTextDocument(doc => {
		const ext = doc.fileName.split('.').pop();
		if (['ts', 'tsx', 'js', 'jsx'].includes(ext)) {
			// start 10-sec timer after save
			if (checkTimer) clearTimeout(checkTimer);
			const currentPos = vscode.window.activeTextEditor?.selection?.active;
			checkTimer = setTimeout(() => {
				const editor = vscode.window.activeTextEditor;
				const cursorNow = editor?.selection?.active;
				if (cursorNow && currentPos.isEqual(cursorNow)) {
					// cursor didn't move in 10 seconds → show prompt
					vscode.window.showInformationMessage(
						'⚠️ Did you run `npm run build`?',
						'Yes', 'No'
					).then(answer => {
						if (answer === 'No') {
							vscode.window.showWarningMessage(
								'Please run `npm run build` to avoid issues!'
							);
						}
					});
				}
			}, 10000); // 10 seconds
		}
	});
}

function deactivate() { }

module.exports = { activate, deactivate };
