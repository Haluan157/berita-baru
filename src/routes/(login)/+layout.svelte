<script lang="ts">
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import '../layout.css';

	let { children } = $props();
</script>

<div class="flex min-h-screen flex-col bg-white transition-colors duration-300 dark:bg-gray-950">
	<!-- Navbar -->
	<header
		class="bg-opacity-95 dark:bg-opacity-95 sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900"
	>
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="flex h-20 items-center justify-between gap-6">
				<!-- Left: Logo + Title -->
				<a href="/home" class="group flex shrink-0 items-center gap-3">
					<div
						class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-blue-600 to-blue-700 shadow-md transition-all duration-300 group-hover:from-blue-700 group-hover:to-blue-800 group-hover:shadow-lg"
					>
						<svg class="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
							/>
						</svg>
					</div>
					<div class="flex flex-col">
						<h1
							class="bg-linear-to-r from-blue-600 to-blue-800 bg-clip-text text-2xl font-bold text-transparent dark:from-blue-400 dark:to-blue-300"
						>
							Berita
						</h1>
						<p class="text-xs font-medium text-gray-500 dark:text-gray-400">Berita Terkini</p>
					</div>
				</a>

				<!-- Right: Theme Toggle -->
				<div class="flex items-center gap-4">
					<ThemeToggle />
				</div>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main
		class="mx-auto w-full max-w-7xl flex-1 px-4 py-12 text-gray-900 sm:px-6 lg:px-8 dark:text-gray-100"
	>
		{@render children()}
	</main>

	<!-- Footer -->
	<Footer />
</div>
