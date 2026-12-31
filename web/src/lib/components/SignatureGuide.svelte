<script lang="ts">
	const linkClass =
		'rounded-sm text-blue-700 underline underline-offset-2 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';
</script>

<section aria-labelledby="signature-guide" class="border-t border-gray-200 bg-white text-gray-700">
	<div class="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-12 sm:px-6 lg:px-8">
		<div class="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
			<div>
				<h2 id="signature-guide" tabindex="-1" class="text-2xl font-bold text-gray-900">
					How to make an email signature
				</h2>
				<ol class="mt-4 list-decimal space-y-3 pl-5">
					<li>
						Enter your name, role, and contact details. Add a photo, social links, or a call to action if helpful.
					</li>
					<li>Choose a horizontal or stacked layout, then adjust the fonts and colors in the live preview.</li>
					<li>
						Select <strong>Copy signature</strong> and paste it into your email client's signature settings. For a
						client that accepts a signature file, choose <strong>More → Download → HTML file</strong>.
					</li>
				</ol>
			</div>
			<figure class="min-w-0">
				<img
					src="/signature-example.png"
					alt="Sample signature for Jordan Lee, Studio Manager at Example Studio, with an email address, phone number, and website"
					loading="lazy"
					width="352"
					height="122"
					class="h-auto max-w-full border border-gray-200 shadow"
				/>
				<figcaption class="mt-2 text-sm text-gray-600">
					An EmailSmith signature with fictional contact details.
				</figcaption>
			</figure>
		</div>
		<div>
			<h2 class="text-2xl font-bold text-gray-900">Check the design before you send</h2>
			<div class="mt-4 grid gap-x-12 gap-y-6 md:grid-cols-2">
				<p>
					Preview approximations of dark mode, blocked images, and classic Outlook. Keep essential contact details in
					text so they're still readable when a recipient blocks images. Send yourself a test email to check the final
					result in your client.
				</p>
				<p>
					Keep separate signatures for work and school in one browser. Export a signature as JSON to back it up or
					import it into EmailSmith in another browser.
				</p>
			</div>
		</div>
		<div>
			<h2 class="text-2xl font-bold text-gray-900">Frequently asked questions</h2>
			<dl class="mt-4 grid gap-x-12 gap-y-6 md:grid-cols-2">
				<div>
					<dt class="font-semibold text-gray-900">Is EmailSmith free?</dt>
					<dd class="mt-1">Yes. You can edit, copy, and download signatures without an account or payment.</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">Where are my signature details saved?</dt>
					<dd class="mt-1">
						EmailSmith processes signature details and uploaded photos in your browser and saves them in browser storage
						when available. Use <strong>More → Delete saved data</strong> to remove saved signatures from that browser.
					</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">Which email clients and file formats can I use?</dt>
					<dd class="mt-1">
						The preview includes setup steps for Gmail, Outlook, Apple Mail, and Thunderbird. Formatting and image
						support vary by client. You can download an HTML file, Typst source, or a PNG image. An image export loses
						clickable links inside the signature.
					</dd>
				</div>
			</dl>
		</div>
		<nav aria-label="Related links" class="flex flex-wrap gap-x-6 gap-y-3 border-t border-gray-200 pt-6">
			<a href="/gmail-signature/" class={linkClass}>How to add an HTML signature to Gmail</a>
			<a href="https://www.toolsmith.online/" target="_blank" rel="noopener noreferrer" class={linkClass}>
				More free tools
			</a>
		</nav>
	</div>
</section>
