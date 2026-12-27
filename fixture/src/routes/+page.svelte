<script lang="ts">
	import CommandPalette from '@kleinbem/web-config/components/CommandPalette';
	import type { CommandItem } from '@kleinbem/web-config/components/CommandPalette';
	import StatusDot from '@kleinbem/web-config/components/StatusDot';
	import FontSizeToggle from '@kleinbem/web-config/font-size/toggle';
	import { fontSize } from '@kleinbem/web-config/font-size/state';
	import { theme } from '@kleinbem/web-config/theme/state';
	import ThemeToggle from '@kleinbem/web-config/theme/toggle';

	let open = $state(false);

	const items: CommandItem[] = [
		{ id: 'dark', title: 'Dark theme', category: 'Theme', onSelect: () => theme.set('dark') },
		{ id: 'reset', title: 'Reset font size', category: 'Font', onSelect: () => fontSize.reset() }
	];
</script>

<svelte:head>
	<title>web-config fixture</title>
</svelte:head>

<main class="prose p-6 space-y-4">
	<h1>Fixture</h1>
	<p>Theme {theme.current} ({theme.preference}), font size {fontSize.current}.</p>
	<div class="flex flex-wrap items-center gap-2">
		<ThemeToggle disabled={false} />
		<ThemeToggle variant="cycle" showLabel />
		<ThemeToggle variant="segmented" showLabel />
		<FontSizeToggle />
		<FontSizeToggle variant="segmented" showLabel />
		<button type="button" onclick={() => (open = true)} class="badge badge-info cursor-pointer">
			Open palette
		</button>
	</div>
	<div class="flex flex-wrap items-center gap-2">
		<StatusDot status="healthy" pulse />
		<StatusDot status="down" size="sm" label="Offline" />
		<span class="badge badge-success">ok</span>
		<span class="badge badge-warning">warn</span>
		<span class="badge badge-danger">err</span>
		<span class="badge badge-info">info</span>
		<span class="badge badge-ai">ai</span>
		<span class="badge badge-muted">muted</span>
	</div>
	<CommandPalette {items} bind:open />
</main>
