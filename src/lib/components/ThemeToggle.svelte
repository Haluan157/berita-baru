<script lang="ts">
	import { onMount } from 'svelte';
	import { DotLottieSvelte } from '@lottiefiles/dotlottie-svelte';

	let isDarkMode = $state(false);

	onMount(() => {
		const isDark = document.documentElement.classList.contains('dark') ||
			localStorage.getItem('theme') === 'dark';
		isDarkMode = isDark;
		if (isDark) {
			document.documentElement.classList.add('dark');
		}
	});

	function toggleTheme() {
		isDarkMode = !isDarkMode;
		if (isDarkMode) {
			document.documentElement.classList.add('dark');
			localStorage.setItem('theme', 'dark');
		} else {
			document.documentElement.classList.remove('dark');
			localStorage.setItem('theme', 'light');
		}
	}
</script>

<button
	type="button"
	onclick={toggleTheme}
	class="p-2 w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
	aria-label="Toggle theme"
>
	{#if isDarkMode}
		<DotLottieSvelte src="images/lottie/Weather-sunny.lottie" loop autoplay />
	{:else}
		<DotLottieSvelte src="images/lottie/Weather-night.lottie" loop autoplay />
	{/if}
</button>
