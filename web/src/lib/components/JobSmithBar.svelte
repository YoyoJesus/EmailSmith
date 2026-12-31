<!-- Links the editor to a JobSmith job. Mounting this loads JobSmith's hidden page, so render it only for a job link. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { connectJobSmith, JOBSMITH_BRIDGE_URL, type LinkedJob } from '#lib/jobsmith.js';

	let {
		jobId,
		onLoad,
		getFile,
		announce,
	}: {
		jobId: string;
		/** Adds the signature, or returns why it could not. */
		onLoad: (file: File) => Promise<string | null>;
		getFile: () => { name: string; content: string };
		announce: (message: string) => void;
	} = $props();
	let frame: HTMLIFrameElement;
	let bridge: ReturnType<typeof connectJobSmith>;
	let job = $state.raw<LinkedJob | null>(null);
	let busy = $state(true);
	let status = $state('Looking for the linked JobSmith job...');
	let error = $state('');
	let jobName = $derived(job && ([job.role, job.company].filter(Boolean).join(' at ') || 'Untitled job'));

	onMount(() => {
		bridge = connectJobSmith(jobId, frame.contentWindow!);
		void run(status, async () => {
			job = await bridge.load();
		});
		return () => bridge.close();
	});

	async function run(progress: string, action: () => Promise<void>) {
		busy = true;
		status = progress;
		error = '';
		try {
			await action();
		} catch (cause) {
			const reason = cause instanceof Error ? cause.message : 'Could not reach JobSmith.';
			error = `${reason} To move a signature as a file, use Export.`;
		} finally {
			if (status === progress) status = '';
			busy = false;
		}
	}

	function load() {
		if (busy) return;
		void run('Loading from JobSmith...', async () => {
			// Ask again, because the job may have changed since this page opened.
			job = await bridge.load();
			if (job.signature) error = (await onLoad(new File([job.signature.content], job.signature.name))) ?? '';
			else status = 'This job has no signature yet.';
		});
	}

	function save() {
		if (busy) return;
		void run('Saving to JobSmith...', async () => {
			const file = getFile();
			await bridge.save(file.name, file.content);
			if (job) job = { ...job, signature: file };
			announce('Signature saved to the job.');
		});
	}
</script>

<iframe bind:this={frame} src={JOBSMITH_BRIDGE_URL} title="JobSmith connection" hidden></iframe>

<section aria-label="Linked JobSmith job" class="border-b border-blue-200 bg-blue-50 text-sm text-blue-950">
	<!-- Left aligned, because status messages from the header appear over the right side. -->
	<div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
		<div class="min-w-0 wrap-anywhere">
			{#if jobName}
				<p>JobSmith job: <strong>{jobName}</strong></p>
				{#if job?.signature}
					<p class="text-xs text-blue-900">Saving replaces the signature attached to this job.</p>
				{/if}
			{/if}
			<p role="status">{status}</p>
			{#if error}<p role="alert" class="text-red-700">{error}</p>{/if}
		</div>
		{#if job}
			<!-- aria-disabled keeps focus on the button while JobSmith answers. -->
			<div class="flex flex-wrap gap-2">
				<button type="button" class="secondary aria-disabled:opacity-60" aria-disabled={busy} onclick={load}>
					Load from job
				</button>
				<button type="button" class="primary aria-disabled:opacity-60" aria-disabled={busy} onclick={save}>
					Save to job
				</button>
			</div>
		{/if}
	</div>
</section>
