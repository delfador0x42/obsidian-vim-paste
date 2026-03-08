import { Plugin } from 'obsidian';

export default class VimPastePlugin extends Plugin {
	private vimApi: any = null;
	private lastYankBuffer = '';
	private lastClipboard = '';

	async onload() {
		console.log('Vim System Paste: Loading plugin');

		this.vimApi = (window as any).CodeMirrorAdapter?.Vim;
		if (!this.vimApi) {
			console.log('Vim System Paste: no CodeMirrorAdapter.Vim');
			return;
		}

		this.registerDomEvent(document, 'keyup', () => this.sync());
		this.registerDomEvent(document, 'click', () => this.sync());
		this.registerDomEvent(document, 'focusin', () => this.sync());

		console.log('Vim System Paste: Plugin loaded');
	}

	private async sync() {
		const yankRegister = this.vimApi
			.getRegisterController()
			.getRegister('yank');
		const yankText: string = yankRegister.keyBuffer[0] || '';

		if (yankText && yankText !== this.lastYankBuffer) {
			await navigator.clipboard.writeText(yankText);
			this.lastYankBuffer = yankText;
			this.lastClipboard = yankText;
			return;
		}

		try {
			const clipText = await navigator.clipboard.readText();
			if (clipText && clipText !== this.lastClipboard) {
				yankRegister.setText(clipText);
				this.lastYankBuffer = yankRegister.keyBuffer[0] || '';
				this.lastClipboard = clipText;
			}
		} catch (_) {
			// Document not focused
		}
	}
}
