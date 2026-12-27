<script lang="ts">
	import { socialPlatforms, type SignatureData, type SocialPlatform } from '#lib/types.js';
	import { MAX_LIST_LENGTH, MAX_TEXT_LENGTH, MAX_URL_LENGTH } from '#lib/signature-schema.js';
	import { getSocialIcon } from '#lib/social-icons.js';
	import { resolveSocialUrl } from '#lib/links.js';
	import { moveAt } from '#lib/reorder.js';
	import EntryCard from '../EntryCard.svelte';

	let { data = $bindable() }: { data: SignatureData } = $props();
	const uid = $props.id();

	function addSocialLink() {
		if (data.socialLinks.length >= MAX_LIST_LENGTH) return;
		data.socialLinks = [...data.socialLinks, { platform: 'linkedin' as SocialPlatform, url: '' }];
	}

	function removeSocialLink(index: number) {
		data.socialLinks = data.socialLinks.filter((_, i) => i !== index);
	}
</script>

<div class="editor-form">
	<div class="editor-heading">
		<h2>Social Links</h2>
		<button
			type="button"
			class="primary editor-add"
			onclick={addSocialLink}
			disabled={data.socialLinks.length >= MAX_LIST_LENGTH}
		>
			+ Add link
		</button>
	</div>
	{#each data.socialLinks as link, i (link)}
		{@const platformLabel = socialPlatforms.find((sp) => sp.value === link.platform)?.label ?? 'link'}
		{@const resolved = resolveSocialUrl(link.platform, link.url)}
		<EntryCard
			index={i}
			count={data.socialLinks.length}
			label={`${platformLabel} link`}
			onMove={(direction) => (data.socialLinks = moveAt(data.socialLinks, i, direction))}
			onRemove={() => removeSocialLink(i)}
		>
			<div class="flex items-end gap-3">
				<div class="mb-2 shrink-0" aria-hidden="true">
					{@html getSocialIcon(link.platform, 20)}
				</div>
				<div class="editor-grid min-w-0 flex-1">
					<div>
						<label for={`${uid}-${i}-platform`}>Platform</label>
						<select id={`${uid}-${i}-platform`} bind:value={link.platform}>
							{#each socialPlatforms as sp}
								<option value={sp.value}>{sp.label}</option>
							{/each}
						</select>
					</div>
					<div>
						<label for={`${uid}-${i}-url`}>Username or profile URL</label>
						<input
							id={`${uid}-${i}-url`}
							type="text"
							inputmode="url"
							autocomplete="off"
							spellcheck="false"
							bind:value={link.url}
							maxlength={MAX_URL_LENGTH}
							placeholder={link.platform === 'custom' ? 'https://example.com' : 'janedoe or https://...'}
							aria-describedby={`${uid}-${i}-resolved`}
						/>
						<p id={`${uid}-${i}-resolved`} class="mt-1 truncate text-xs text-gray-500">
							{#if !link.url.trim()}
								&nbsp;
							{:else if resolved}
								Links to <span class="font-mono">{resolved}</span>
							{:else}
								<span class="text-red-700">Not a supported link. Use an http or https address.</span>
							{/if}
						</p>
					</div>
				</div>
			</div>
		</EntryCard>
	{:else}
		<p class="editor-empty">No social links yet.</p>
	{/each}

	<section class="editor-card" aria-labelledby={`${uid}-cta`}>
		<h3 id={`${uid}-cta`} class="editor-subheading">Action link</h3>
		<p class="editor-description">Optional bold link below your details, for example "Book a meeting".</p>
		<div class="editor-grid">
			<div>
				<label for={`${uid}-cta-text`}>Link text</label>
				<input
					id={`${uid}-cta-text`}
					type="text"
					bind:value={data.ctaText}
					maxlength={MAX_TEXT_LENGTH}
					placeholder="Book a meeting"
				/>
			</div>
			<div>
				<label for={`${uid}-cta-url`}>Link URL</label>
				<input
					id={`${uid}-cta-url`}
					type="url"
					bind:value={data.ctaUrl}
					maxlength={MAX_URL_LENGTH}
					placeholder="https://cal.example.com/you"
				/>
			</div>
		</div>
	</section>
</div>
