<script lang="ts">
	const linkClass = 'font-medium text-blue-700 underline underline-offset-4';
	const desktopHelp = 'https://support.google.com/mail/answer/8395?co=GENIE.Platform%3DDesktop&hl=en';
	const troubleshootingHelp = 'https://support.google.com/mail/answer/11468381?hl=en';
</script>

<svelte:head>
	<title>How to Add an HTML Email Signature to Gmail | EmailSmith</title>
	<meta
		name="description"
		content="Paste a formatted signature into Gmail, set defaults for new messages and replies, and fix missing images or lost formatting."
	/>
	<link rel="canonical" href="https://email.toolsmith.online/gmail-signature/" />
</svelte:head>

<main class="min-h-screen bg-white">
	<article class="mx-auto max-w-3xl px-4 py-10 text-gray-700 sm:px-6 sm:py-14">
		<p class="mb-5 text-sm"><a class={linkClass} href="/">EmailSmith signature generator</a></p>
		<h1 class="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">How to add an HTML signature to Gmail</h1>
		<p class="mt-4 leading-relaxed">
			Set up your signature in Gmail on a computer. Gmail's signature field accepts formatted content. With EmailSmith,
			<strong>Copy signature</strong> puts the formatted version on your clipboard. <strong>Copy HTML</strong> gives you the
			source code, which Gmail may paste as visible markup.
		</p>

		<section class="mt-8" aria-labelledby="add-signature">
			<h2 id="add-signature" class="text-xl font-bold text-gray-900">Paste and set your defaults</h2>
			<ol class="mt-3 list-decimal space-y-3 pl-5 leading-relaxed">
				<li>
					<a class={linkClass} href="/">Build your signature in EmailSmith</a> and select
					<strong>Copy signature</strong>. If EmailSmith reports <strong>Copied as HTML</strong>, use a regular copy of
					the rendered signature from the downloaded HTML file. Open the file in a browser, select the visible
					signature, and copy it.
				</li>
				<li>
					In Gmail, select <strong>Settings → See all settings</strong>. On the <strong>General</strong> tab, find
					<strong>Signature</strong>. Choose <strong>Create new</strong> and give it a name, or select an existing signature
					to edit it.
				</li>
				<li>
					Paste into the signature box with your usual paste shortcut. Under <strong>Signature defaults</strong>, choose
					which signature appears in new messages and which appears in replies or forwards. With multiple sending
					addresses, pick the address first.
				</li>
				<li>
					Select <strong>Save Changes</strong> at the bottom. Open a new draft and check that the signature appears. Send
					a test to yourself and check that the links and images work in the received message.
				</li>
			</ol>
			<p class="mt-3 leading-relaxed">
				To select a signature for just one message, use the pen icon in the compose toolbar.
				<a class={linkClass} href={desktopHelp}>Gmail Help for desktop signatures</a>
			</p>
		</section>

		<section class="mt-8" aria-labelledby="fix-signature">
			<h2 id="fix-signature" class="text-xl font-bold text-gray-900">Fix missing images or formatting</h2>
			<dl class="mt-3 space-y-4 leading-relaxed">
				<div>
					<dt class="font-semibold text-gray-900">My logo or photo is missing</dt>
					<dd>
						Use Gmail's image button to add a small image from your device or a publicly accessible image URL. If you
						use a Drive image, check that recipients can access it before sending. Browser-uploaded photos in EmailSmith
						are embedded in the copied HTML and may disappear when pasted into Gmail.
					</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">Gmail rejects the signature or drops its styles</dt>
					<dd>
						Gmail allows up to 10,000 characters, and an image counts toward that limit. Try a smaller image and remove
						optional elements such as social icons. If formatting is unavailable, open a compose window and turn off
						<strong>Plain text mode</strong> from its options menu before editing your signature again.
					</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">The signature seems to disappear in a reply</dt>
					<dd>
						Check the default for replies and forwards. In a sent conversation, Gmail may tuck the signature under the
						three-dot control that shows trimmed content.
					</dd>
				</div>
			</dl>
			<p class="mt-3"><a class={linkClass} href={troubleshootingHelp}>Gmail Help for signature troubleshooting</a></p>
		</section>

		<section class="mt-8" aria-labelledby="mobile-signature">
			<h2 id="mobile-signature" class="text-xl font-bold text-gray-900">Check the Gmail app on your phone</h2>
			<p class="mt-3 leading-relaxed">
				The Gmail app has a separate mobile signature setting. If you leave it unset, Gmail uses the signature you set
				on the web for new messages. Check the setting for the account you send from.
			</p>
			<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-2">
				<li>
					<a class={linkClass} href="https://support.google.com/mail/answer/8395?co=GENIE.Platform%3DAndroid&hl=en">
						Gmail Help for Android
					</a>
				</li>
				<li>
					<a class={linkClass} href="https://support.google.com/mail/answer/8395?co=GENIE.Platform%3DiOS&hl=en">
						Gmail Help for iPhone and iPad
					</a>
				</li>
			</ul>
		</section>
	</article>
</main>
