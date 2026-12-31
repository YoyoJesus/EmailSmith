<script>
	import '../app.css';
	let { children } = $props();
</script>

<svelte:head>
	<meta name="application-name" content="EmailSmith" />
</svelte:head>

{@render children()}
