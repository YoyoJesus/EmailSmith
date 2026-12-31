<script lang="ts">
	import { ColorField } from 'smithui';
	import { defaultSignatureData, type ColorSettings, type SignatureData } from '#lib/types.js';

	let { data = $bindable() }: { data: SignatureData } = $props();

	const COLORS: { key: keyof ColorSettings; label: string; hint: string }[] = [
		{ key: 'nameColor', label: 'Name Color', hint: 'Your name' },
		{ key: 'titleColor', label: 'Title Color', hint: 'Titles and subtitle' },
		{ key: 'textColor', label: 'Text Color', hint: 'Contact details and sign-off' },
		{ key: 'accentColor', label: 'Accent Color', hint: 'Action link' },
		{ key: 'linkColor', label: 'Link Color', hint: 'Email and web links' },
		{ key: 'dividerColor', label: 'Divider Color', hint: 'Separator line' },
	];

	function resetColors() {
		data.colors = { ...defaultSignatureData.colors };
	}
</script>

<div class="editor-form">
	<div class="editor-heading">
		<h2>Color Settings</h2>
		<button type="button" class="editor-action" onclick={resetColors}>Reset to Default</button>
	</div>
	<section class="editor-card" aria-label="Colors">
		{#each COLORS as color (color.key)}
			<ColorField label={color.label} hint={color.hint} bind:value={data.colors[color.key]} />
		{/each}
	</section>
</div>
