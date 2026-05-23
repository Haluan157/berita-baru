<script lang="ts">
	import Search from '$lib/components/Search.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import Footer from '$lib/components/Footer.svelte';
    import '../layout.css';

	let { children } = $props();
</script>

<div class="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
	<!-- Navbar -->
	<header class="sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex items-center justify-between h-16 gap-4">
				<!-- Left: Logo + Title -->
				<a href="/home" class="flex items-center gap-3 shrink-0 hover:opacity-80 transition-opacity">
					<div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
						<svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
						</svg>
					</div>
					<h1 class="text-xl font-bold text-gray-900 dark:text-white whitespace-nowrap">Berita</h1>
				</a>

				<!-- Right: Search + Theme Toggle -->
				<div class="flex items-center gap-3 flex-1 justify-end">
					<Search />
					<ThemeToggle />
				</div>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full text-gray-900 dark:text-gray-100">
		{@render children()}
	</main>

	<!-- Footer -->
	<Footer />
</div>
