<script lang="ts">
	import Search from '$lib/components/Search.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import Footer from '$lib/components/Footer.svelte';
    import '../layout.css';

	let { children } = $props();
</script>
	<!-- Main Content -->
	<main class="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full text-gray-900 dark:text-gray-100">
		{@render children()}
	</main>
	<ThemeToggle />
