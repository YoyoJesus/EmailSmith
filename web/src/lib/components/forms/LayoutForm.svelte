<script lang="ts">
	import { defaultSignatureData, type SignatureData } from '#lib/types.js';
	import { MAX_TEXT_LENGTH } from '#lib/signature-schema.js';

	let { data = $bindable() }: { data: SignatureData } = $props();
	const uid = $props.id();

	const layouts = [
		{ id: 'horizontal', label: 'Horizontal' },
		{ id: 'stacked', label: 'Stacked' },
	] as const;

	function resetLayout() {
		data.layout = {
			...defaultSignatureData.layout,
			imageSize: data.layout.imageSize,
			imageShape: data.layout.imageShape,
		};
	}
</script>

<div class="editor-form">
	<div class="editor-heading">
		<h2>Layout Settings</h2>
		<button type="button" class="editor-action" onclick={resetLayout}>Reset to Default</button>
	</div>
	<fieldset class="editor-card">
		<legend class="sr-only">Arrangement</legend>
		<p class="editor-subheading" aria-hidden="true">Arrangement</p>
		<div class="editor-grid">
			{#each layouts as option (option.id)}
				<button
					type="button"
					class="editor-choice flex-col! items-center!"
					aria-pressed={data.layout.layout === option.id}
					onclick={() => (data.layout.layout = option.id)}
				>
					{#if option.id === 'horizontal'}
						<span class="flex items-center gap-2" aria-hidden="true">
							<span class="h-6 w-6 shrink-0 rounded-full bg-gray-300"></span>
							<span class="flex flex-col gap-1">
								<span class="h-1 w-12 rounded bg-gray-300"></span>
								<span class="h-1 w-8 rounded bg-gray-200"></span>
							</span>
						</span>
					{:else}
						<span class="flex flex-col items-center gap-1" aria-hidden="true">
							<span class="h-6 w-6 rounded-full bg-gray-300"></span>
							<span class="h-1 w-12 rounded bg-gray-300"></span>
							<span class="h-1 w-8 rounded bg-gray-200"></span>
						</span>
					{/if}
					{option.label}
				</button>
			{/each}
		</div>
	</fieldset>
	<section class="editor-card" aria-labelledby={`${uid}-details`}>
		<h3 id={`${uid}-details`} class="editor-subheading">Details</h3>
		<div class="editor-grid">
			<div>
				<label for={`${uid}-divider`}>Divider style</label>
				<select id={`${uid}-divider`} bind:value={data.layout.dividerStyle}>
					<option value="solid">Solid</option>
					<option value="dashed">Dashed</option>
					<option value="dotted">Dotted</option>
					<option value="none">None</option>
				</select>
			</div>
			<div class="editor-span">
				<label class="editor-check">
					<input type="checkbox" bind:checked={data.layout.showSignoff} />
					Show sign-off text
				</label>
				{#if data.layout.showSignoff}
					<label for={`${uid}-signoff`} class="sr-only">Sign-off text</label>
					<input
						id={`${uid}-signoff`}
						type="text"
						bind:value={data.layout.signoffText}
						maxlength={MAX_TEXT_LENGTH}
						placeholder="Best regards,"
						class="mt-1"
					/>
				{/if}
			</div>
		</div>
	</section>
</div>
