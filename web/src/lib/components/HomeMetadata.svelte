<script lang="ts">
	const title = 'Free HTML Email Signature Generator | EmailSmith';
	const description =
		'Create a free HTML email signature with a live preview. Copy it for your email client or download HTML, Typst, or PNG. No account required.';
	const url = 'https://email.toolsmith.online/';
	const image = `${url}emailsmith-social.png`;
	const imageAlt = 'EmailSmith free HTML email signature generator with a sample signature for Jordan Lee';
	const application = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'EmailSmith',
		url,
		description,
		applicationCategory: 'UtilitiesApplication',
		operatingSystem: 'Any',
		isAccessibleForFree: true,
		offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
	};
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="EmailSmith" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={imageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
	<meta name="twitter:image:alt" content={imageAlt} />
	<!-- The structured data contains only fixed strings and values. -->
	{@html `<script type="application/ld+json">${JSON.stringify(application)}</script>`}
</svelte:head>
