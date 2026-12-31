<script lang="ts">
	import { GuideSection } from 'smithui';
</script>

<!-- The header link and existing addresses point here, and the header link moves focus here. -->
<div id="signature-guide" tabindex="-1">
	<GuideSection
		id="signature-guide-title"
		title="How to make an email signature"
		image={{
			src: '/signature-example.png',
			alt: 'Sample signature for Jordan Lee, Studio Manager at Example Studio, with an email address, phone number, and website',
			width: 352,
			height: 122,
		}}
		caption="An EmailSmith signature with fictional contact details."
	>
		{#snippet steps()}
			<li>Enter your name, role, and contact details. Add a photo, social links, or a call to action if helpful.</li>
			<li>Choose a horizontal or stacked layout, then adjust the fonts and colors in the live preview.</li>
			<li>
				Select <strong>Copy signature</strong> and paste it into your email client's signature settings. For a client
				that accepts a signature file, choose <strong>More → Download → HTML file</strong>.
			</li>
		{/snippet}

		<h2>Check the design before you send</h2>
		<p>
			Preview approximations of dark mode, blocked images, and classic Outlook. Keep essential contact details in text
			so they're still readable when a recipient blocks images. Send yourself a test email to check the final result in
			your client.
		</p>
		<p>
			Keep separate signatures for work and school in one browser. Export a signature as JSON to back it up or import it
			into EmailSmith in another browser.
		</p>

		{#snippet faq()}
			<div>
				<dt>Is EmailSmith free?</dt>
				<dd>Yes. You can edit, copy, and download signatures without an account or payment.</dd>
			</div>
			<div>
				<dt>Where are my signature details saved?</dt>
				<dd>
					EmailSmith processes signature details and uploaded photos in your browser and saves them in browser storage
					when available. Use <strong>More → Delete saved data</strong> to remove saved signatures from that browser.
				</dd>
			</div>
			<div>
				<dt>Which email clients and file formats can I use?</dt>
				<dd>
					The preview includes setup steps for Gmail, Outlook, Apple Mail, and Thunderbird. Formatting and image support
					vary by client. You can download an HTML file, Typst source, or a PNG image. An image export loses clickable
					links inside the signature.
				</dd>
			</div>
		{/snippet}

		{#snippet links()}
			<a href="/gmail-signature/">How to add an HTML signature to Gmail</a>
			<a href="https://www.toolsmith.online/" target="_blank" rel="noopener noreferrer">More free tools</a>
		{/snippet}
	</GuideSection>
</div>
