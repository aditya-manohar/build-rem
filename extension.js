const vscode = require('vscode');

function activate(context) {
	console.log('Build Reminder Extension active');

	let lastRelevantSave = 0;

	// Track relevant file saves
	vscode.workspace.onDidSaveTextDocument(doc => {
		const ext = doc.fileName.split('.').pop();
		if (['ts', 'tsx', 'js', 'jsx'].includes(ext)) {
			lastRelevantSave = Date.now(); // update every save
		}
	});

	// Trigger popup on editor change
	vscode.window.onDidChangeActiveTextEditor(editor => {
		if (!editor) return;

		if (lastRelevantSave) {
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
			lastRelevantSave = 0; // reset until next save
		}
	});

	// Trigger popup on VS Code window focus (optional)
	vscode.window.onDidChangeWindowState(state => {
		if (state.focused && lastRelevantSave) {
			vscode.window.showInformationMessage(
				'⚠️ Did you run `npm run build`',
				'Yes', 'No'
			).then(answer => {
				if (answer === 'No') {
					vscode.window.showWarningMessage(
						'Please run `npm run build` to avoid issues!'
					);
				}
			});
			lastRelevantSave = 0; // reset until next save
		}
	});
}

function deactivate() { }

module.exports = { activate, deactivate };
