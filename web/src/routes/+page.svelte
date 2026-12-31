<script lang="ts">
	import HomeMetadata from '#lib/components/HomeMetadata.svelte';
	import SignatureGuide from '#lib/components/SignatureGuide.svelte';
	import {
		AppFooter,
		AppHeader,
		ConfirmDialog,
		createFooterStore,
		MobileWarning,
		removeOwnedStorageKeys,
		SegmentedControl,
		TabBar,
		TwoPanelShell,
		type MenuGroup,
	} from 'smithui';
	import { onMount, untrack } from 'svelte';
	import {
		activeSignature,
		addSignature,
		canAddSignature,
		createLibrary,
		exportSignature,
		FOOTER_STORAGE_KEY,
		importSignature,
		loadLibrary,
		OWNED_LOCAL_STORAGE_KEYS,
		removeSignature,
		saveLibrary,
		STORAGE_KEY,
		type SignatureLibrary,
	} from '#lib/store.js';
	import { jobIdFromHash } from '#lib/jobsmith.js';
	import { generateSignatureHtml } from '#lib/html-generator.js';
	import { generateTypstCode } from '#lib/typst-generator.js';
	import { downloadBlob, fileStem, htmlDocument, renderPng, type DownloadKind } from '#lib/download.js';
	import { compatibilityWarnings } from '#lib/email-compat.js';
	import { copyMessage, copyPlainText, copyRichHtml, type CopyAction, type CopyOutcome } from '#lib/clipboard.js';
	import { defaultSignatureData, type SignatureData } from '#lib/types.js';
	import JobSmithBar from '#lib/components/JobSmithBar.svelte';
	import PreviewPanel, { type ViewMode } from '#lib/components/PreviewPanel.svelte';
	import SignatureManager from '#lib/components/SignatureManager.svelte';
	import InfoForm from '#lib/components/forms/InfoForm.svelte';
	import PhotoForm from '#lib/components/forms/PhotoForm.svelte';
	import ContactForm from '#lib/components/forms/ContactForm.svelte';
	import SocialForm from '#lib/components/forms/SocialForm.svelte';
	import LayoutForm from '#lib/components/forms/LayoutForm.svelte';
	import FontsForm from '#lib/components/forms/FontsForm.svelte';
	import ColorsForm from '#lib/components/forms/ColorsForm.svelte';

	const footerStore = createFooterStore(FOOTER_STORAGE_KEY);

	let library: SignatureLibrary = $state(createLibrary());
	let data: SignatureData = $state(structuredClone(defaultSignatureData));
	let storageWarning = $state('');
	let loadFailed = $state(false);
	let activeTab: string = $state('info');
	let viewMode: ViewMode = $state('preview');
	let copyStatus = $state('');
	let clearDataOpen = $state(false);
	let loaded = $state(false);
	let jobId = $state<string | null>(null);
	let copied = $state<{ action: CopyAction; outcome: CopyOutcome } | null>(null);
	let menuButton = $state<HTMLButtonElement>();
	let statusTimer: ReturnType<typeof setTimeout> | undefined;
	let skipNextPersistence = false;

	let signatureHtml = $derived(generateSignatureHtml(data));
	let typstCode = $derived(generateTypstCode(data));
	let warnings = $derived(compatibilityWarnings(data));

	let active = $derived(activeSignature(library));

	function persist() {
		let result: ReturnType<typeof saveLibrary>;
		try {
			result = saveLibrary(window.localStorage, $state.snapshot(library));
		} catch {
			result = { ok: false, reason: 'blocked' };
		}
		if (result.ok) {
			storageWarning = '';
			loadFailed = false;
		} else {
			storageWarning =
				result.reason === 'quota'
					? 'Changes are not being saved: browser storage is full. Remove the uploaded photo or delete other signatures, then edit again.'
					: 'Changes are not being saved: this browser blocked storage. Your work will be lost when the page closes.';
		}
	}

	// Persist state only after the initial load so saved data is not overwritten.
	$effect(() => {
		const snapshot = $state.snapshot(data);
		const name = active.name;
		if (!loaded) return;
		if (skipNextPersistence) {
			skipNextPersistence = false;
			return;
		}
		untrack(() => {
			const current = activeSignature(library);
			current.data = snapshot;
			current.name = name;
			persist();
		});
	});

	function loadSaved(keepWhenEmpty = false) {
		let result: ReturnType<typeof loadLibrary>;
		try {
			result = loadLibrary(window.localStorage);
		} catch {
			result = { library: createLibrary(), status: 'unreadable' };
		}
		if (keepWhenEmpty && result.status === 'empty') return;
		library = result.library;
		data = structuredClone(activeSignature(result.library).data);
		// Leave unreadable data in place until the person edits or deletes it.
		loadFailed = result.status === 'unreadable';
		skipNextPersistence = loadFailed;
	}

	onMount(() => {
		// The prerendered form accepts typing before this runs, so a first visit keeps what was typed.
		loadSaved(true);
		footerStore.loadFromStorage();
		jobId = jobIdFromHash(location.hash);
		loaded = true;
	});

	// Each save writes every signature, so pick up changes from other tabs before this one overwrites them.
	function onStorage(event: StorageEvent) {
		if (event.key !== STORAGE_KEY && event.key !== null) return;
		const activeId = library.activeId;
		loadSaved();
		if (library.signatures.some((s) => s.id === activeId)) {
			library.activeId = activeId;
			data = structuredClone($state.snapshot(activeSignature(library).data));
		}
		// Saving here would notify the other tab, which would save and notify this one again.
		skipNextPersistence = true;
	}

	function selectSignature(id: string) {
		if (!library.signatures.some((s) => s.id === id)) return;
		skipNextPersistence = true;
		library.activeId = id;
		data = structuredClone($state.snapshot(activeSignature(library).data));
		persist();
	}

	function addAndSelect(next: SignatureLibrary) {
		skipNextPersistence = true;
		library = next;
		data = structuredClone($state.snapshot(activeSignature(library).data));
		persist();
	}

	function newSignature() {
		addAndSelect(addSignature(library, '', structuredClone(defaultSignatureData)));
		announce(`Created ${active.name}.`);
	}

	function duplicateSignature() {
		addAndSelect(addSignature(library, `${active.name} copy`, $state.snapshot(data)));
		announce(`Created ${active.name}.`);
	}

	function deleteSignature() {
		const name = active.name;
		if (!confirm(`Delete "${name}" from this browser? This cannot be undone.`)) return;
		addAndSelect(removeSignature(library, active.id));
		announce(`Deleted ${name}.`);
	}

	/** Adds the signature in `file` and selects it, or returns why it could not. */
	async function addFromFile(file: File): Promise<string | null> {
		const result = file.size <= 5 * 1024 * 1024 ? importSignature(await file.text()) : ({ ok: false } as const);
		if (!result.ok) return 'That file is not an EmailSmith signature export.';
		if (!canAddSignature(library)) return 'Your list of signatures is full. Delete one, then try again.';
		addAndSelect(addSignature(library, result.name, result.data));
		announce(`Imported ${active.name}.`);
		return null;
	}

	async function importFile(file: File) {
		const problem = await addFromFile(file);
		if (problem) announce(problem);
	}

	function signatureFile() {
		const signature = { ...$state.snapshot(active), data: $state.snapshot(data) };
		return { name: `${fileStem(signature.name)}.emailsmith.json`, content: exportSignature(signature) };
	}

	function exportFile() {
		const { name, content } = signatureFile();
		downloadBlob(new Blob([content], { type: 'application/json' }), name);
		announce(`Exported ${active.name}.`);
	}

	async function download(kind: DownloadKind) {
		const stem = fileStem(active.name);
		if (kind === 'html') {
			downloadBlob(new Blob([htmlDocument(signatureHtml)], { type: 'text/html' }), `${stem}.html`);
			announce('Downloaded the signature as an HTML file.');
		} else if (kind === 'typst') {
			downloadBlob(new Blob([typstCode], { type: 'text/plain' }), `${stem}.typ`);
			announce(
				data.profileImage || data.profileImageUrl
					? 'Downloaded the Typst file. Save your photo as photo.jpg next to it before compiling.'
					: 'Downloaded the Typst file.',
			);
		} else {
			// The image renderer cannot fetch remote files, so prefer the embedded upload when there is one.
			const pngData = data.profileImage ? { ...$state.snapshot(data), profileImageUrl: '' } : $state.snapshot(data);
			try {
				downloadBlob(await renderPng(generateSignatureHtml(pngData)), `${stem}.png`);
				announce(
					!data.profileImage && data.profileImageUrl
						? 'Downloaded the PNG. Hosted photos cannot be drawn into the image, so upload the photo to include it.'
						: 'Downloaded the signature as a PNG image.',
				);
			} catch {
				announce('This browser could not render the PNG. Try the HTML file or another browser.');
			}
		}
	}

	// One timer covers every status message, so overlapping clicks cannot clear a newer message early.
	function announce(message: string) {
		copyStatus = message;
		clearTimeout(statusTimer);
		statusTimer = setTimeout(() => {
			copyStatus = '';
			copied = null;
		}, 4000);
	}

	// The signature copies as rich HTML so it pastes formatted; HTML and Typst copy their source as plain text.
	async function copy(action: CopyAction): Promise<boolean> {
		const outcome: CopyOutcome =
			action === 'signature'
				? await copyRichHtml(signatureHtml)
				: (await copyPlainText(action === 'html' ? signatureHtml : typstCode))
					? 'copied'
					: 'failed';
		copied = { action, outcome };
		announce(copyMessage(action, outcome));
		return outcome !== 'failed';
	}

	function clearBrowserData(): string | null {
		let failed: string[] = [...OWNED_LOCAL_STORAGE_KEYS];
		try {
			failed = removeOwnedStorageKeys(window.localStorage, OWNED_LOCAL_STORAGE_KEYS).failed;
		} catch {
			/* Storage access can be blocked by the browser. */
		}
		skipNextPersistence = true;
		library = createLibrary();
		data = structuredClone(defaultSignatureData);
		storageWarning = '';
		loadFailed = false;
		footerStore.reset();
		activeTab = 'info';
		viewMode = 'preview';
		if (failed.length) {
			return 'The page was reset, but browser storage could not confirm removal of all saved data. Check your browser storage settings and try again.';
		}
		return null;
	}

	function toggleFooter() {
		footerStore.toggle();
		footerStore.saveToStorage();
	}

	function openGuide(event: MouseEvent) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !jobIdFromHash(location.hash)) return;
		const guide = document.getElementById('signature-guide');
		if (!guide) return;
		event.preventDefault();
		guide.focus({ preventScroll: true });
		guide.scrollIntoView();
	}

	const SIGNATURE_LABELS: Record<CopyOutcome, string> = {
		copied: 'Copied',
		fallback: 'Copied as HTML',
		failed: 'Copy failed',
	};
	let signatureLabel = $derived(copied?.action === 'signature' ? SIGNATURE_LABELS[copied.outcome] : 'Copy signature');

	let menu: MenuGroup[] = $derived([
		{
			label: 'Other formats',
			items: [
				{
					label: 'Copy HTML',
					hint: 'Raw HTML source for clients that accept it',
					onSelect: () => void copy('html'),
				},
				{
					label: 'Copy Typst',
					hint: 'Typst source for rendering an image or PDF',
					onSelect: () => void copy('typst'),
				},
			],
		},
		{
			label: 'Download',
			items: [
				{
					label: 'HTML file',
					hint: 'For clients that attach a signature file, such as Thunderbird',
					onSelect: () => void download('html'),
				},
				{ label: 'Typst file', hint: 'Compile locally to a PDF or image', onSelect: () => void download('typst') },
				{ label: 'PNG image', hint: 'For tools that do not accept HTML', onSelect: () => void download('png') },
			],
		},
		{
			label: 'View',
			items: [
				{
					label: $footerStore ? 'Show footer' : 'Hide footer',
					hint: 'Credits and project links',
					onSelect: toggleFooter,
				},
			],
		},
		{
			label: 'Your data',
			items: [
				{
					label: 'Delete saved data',
					hint: 'Remove saved data from this browser',
					danger: true,
					onSelect: () => (clearDataOpen = true),
				},
			],
		},
	]);

	const viewModes: { id: ViewMode; label: string }[] = [
		{ id: 'preview', label: 'Preview' },
		{ id: 'html', label: 'HTML' },
		{ id: 'typst', label: 'Typst' },
	];

	const tabs = [
		{ id: 'info', label: 'Info' },
		{ id: 'photo', label: 'Photo' },
		{ id: 'contact', label: 'Contact' },
		{ id: 'social', label: 'Social' },
		{ id: 'layout', label: 'Layout', group: 'appearance' },
		{ id: 'fonts', label: 'Fonts', group: 'appearance' },
		{ id: 'colors', label: 'Colors', group: 'appearance' },
	] as const;
</script>

<HomeMetadata />
<svelte:window onstorage={onStorage} onhashchange={() => (jobId = jobIdFromHash(location.hash))} />

<MobileWarning />
<TwoPanelShell>
	{#snippet header()}
		<AppHeader
			brand="EmailSmith"
			title="Free email signature generator"
			{menu}
			primary={{ label: signatureLabel, onSelect: () => void copy('signature') }}
			bind:menuButton
		>
			{#snippet links()}
				<a href="#signature-guide" onclick={openGuide}>How it works</a>
			{/snippet}
			{#snippet viewActions()}
				<SegmentedControl label="Right panel view" options={viewModes} bind:value={viewMode} />
			{/snippet}
			<p
				class="{copyStatus
					? ''
					: 'sr-only'} absolute right-4 top-full z-20 mt-2 max-w-sm rounded-md bg-gray-900 px-3 py-2 text-sm text-white shadow-lg sm:right-6 lg:right-8"
				role="status"
				aria-live="polite"
			>
				{copyStatus}
			</p>
		</AppHeader>
		{#if jobId}
			{#key jobId}<JobSmithBar {jobId} onLoad={addFromFile} getFile={signatureFile} {announce} />{/key}
		{/if}
	{/snippet}

	{#snippet left()}
		{#if loadFailed}
			<div role="alert" class="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
				<p>
					Saved data in this browser could not be read, so EmailSmith started with default values. Editing will replace
					the unreadable data.
				</p>
				<button type="button" class="secondary mt-2 text-sm" onclick={() => (clearDataOpen = true)}>
					Delete saved data
				</button>
			</div>
		{/if}
		{#if storageWarning}
			<p role="alert" class="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
				{storageWarning}
			</p>
		{/if}
		<SignatureManager
			signatures={library.signatures}
			activeId={library.activeId}
			bind:activeName={active.name}
			canAdd={canAddSignature(library)}
			onSelect={selectSignature}
			onAdd={newSignature}
			onDuplicate={duplicateSignature}
			onDelete={deleteSignature}
			onImport={importFile}
			onExport={exportFile}
		/>
		<TabBar {tabs} bind:activeTab panelId="editor-panel" />

		<div id="editor-panel" role="tabpanel" aria-labelledby={`editor-panel-${activeTab}`}>
			{#if activeTab === 'info'}
				<InfoForm bind:data />
			{:else if activeTab === 'photo'}
				<PhotoForm bind:data />
			{:else if activeTab === 'contact'}
				<ContactForm bind:data />
			{:else if activeTab === 'social'}
				<SocialForm bind:data />
			{:else if activeTab === 'layout'}
				<LayoutForm bind:data />
			{:else if activeTab === 'fonts'}
				<FontsForm bind:data />
			{:else if activeTab === 'colors'}
				<ColorsForm bind:data />
			{/if}
		</div>
	{/snippet}

	{#snippet preview()}
		<PreviewPanel {viewMode} {signatureHtml} {typstCode} {warnings} onCopy={copy} />
	{/snippet}

	{#snippet footer()}
		<AppFooter
			hidden={$footerStore}
			onHide={() => {
				toggleFooter();
				menuButton?.focus();
			}}
			name="EmailSmith"
			version={__APP_VERSION__}
			repoUrl="https://github.com/YoyoJesus/EmailSmith"
		>
			<span>by <a href="https://asternberg.xyz" target="_blank" rel="noopener noreferrer">Austin Sternberg</a></span>
		</AppFooter>
	{/snippet}
</TwoPanelShell>

<ConfirmDialog
	bind:open={clearDataOpen}
	title="Delete saved data?"
	confirmLabel="Delete saved data"
	onConfirm={clearBrowserData}
>
	<p>This permanently deletes data saved in this browser:</p>
	<ul class="list-disc space-y-1 pl-5">
		<li>every saved signature, including fields, style settings, and uploaded photos</li>
		<li>footer display preference</li>
	</ul>
	<p>Every field returns to its default value.</p>
</ConfirmDialog>

<SignatureGuide />
