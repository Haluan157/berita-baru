<script lang="ts">
    import { PUBLIC_TELEGRAM_BOT_USERNAME } from "$env/static/public"
    import { enhance} from '$app/forms'
    import type { PageProps} from './$types'
    let { data, form}: PageProps = $props()
</script>

<div class="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
	<div class="w-full max-w-md">
		<!-- Step Indicator -->
		<div class="mb-12">
			<div class="flex items-center justify-between">
				<div class="flex items-center">
					<div class={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm ${data?.step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
						1
					</div>
					<div class={`w-12 h-1 mx-2 ${data?.step >= 2 ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`}></div>
				</div>
				<div class="flex items-center">
					<div class={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm ${data?.step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
						2
					</div>
					<div class={`w-12 h-1 mx-2 ${data?.step >= 3 ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`}></div>
				</div>
				<div class="flex items-center">
					<div class={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm ${data?.step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
						3
					</div>
				</div>
			</div>
		</div>

		<!-- Form Container -->
		<div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 space-y-6">
			{#if data?.step === 1}
				<div>
					<h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Buat Akun Baru</h2>
					<p class="text-gray-500 dark:text-gray-400 text-sm">Langkah 1: Informasi Dasar</p>
				</div>

				<form use:enhance={({ submitter}) => {
					const button = submitter as HTMLButtonElement
					const originalText = button.textContent;
                    button.disabled = true;
                    button.textContent = 'Memproses...';
					button.style.cursor = "wait"
                    return async({ update}) => {
                        await update();
                        button.disabled = false;
                        button.textContent = originalText;
						button.style.cursor = "default"
                    }
                }} action="?/step1" method="post" class="space-y-4">
					<div>
						<label for="name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nama Lengkap</label>
						<input 
							type="text" 
							id="name"
							name="name" 
							placeholder="Masukkan nama lengkap Anda" 
							required
							class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
						>
					</div>
					<div>
						<label for="username" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Username</label>
						<input 
							type="text" 
							id="username"
							name="username" 
							placeholder="Pilih username unik" 
							required
							class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
						>
					</div>
					<div>
						<label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
						<input 
							type="password" 
							id="password"
							name="password" 
							placeholder="Masukkan password" 
							required
							class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
						>
					</div>
					<div>
						<label for="passwordConfirm" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Konfirmasi Password</label>
						<input 
							type="password" 
							id="passwordConfirm"
							name="passwordConfirm" 
							placeholder="Konfirmasi password" 
							required
							class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
						>
					</div>
					<button 
						type="submit"
						class="w-full bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:hover:scale-100 text-white font-semibold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 mt-2"
					>
						Lanjutkan ke Langkah 2
					</button>
				</form>
			{:else if data?.step === 2}
				<div>
					<h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Verifikasi Telegram</h2>
					<p class="text-gray-500 dark:text-gray-400 text-sm">Langkah 2: Chat ID Telegram</p>
				</div>

				<form use:enhance={({ submitter }) => {
                    const button = submitter as HTMLButtonElement
					const originalText = button.textContent;
                    button.disabled = true;
                    button.textContent = 'Memproses...';
                    return async({ result, update }) => {
						if (result.type === "failure" && result?.status === 401)
							await update({ reset: true, invalidateAll: true })
						else
                        	await update();
                        button.disabled = false;
                        button.textContent = originalText;
                    }
                }} action="?/step2" method="post" class="space-y-4">
					<div>
						<label for="chatId" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Chat ID</label>
						<input 
							type="text" 
							id="chatId"
							name="chatId" 
							placeholder="Masukkan Chat ID Anda" 
							required
							class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
						>
					</div>

					<div class="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
						<p class="text-sm text-gray-700 dark:text-gray-300">
							📱 Hubungi <a 
								href={`https://t.me/${PUBLIC_TELEGRAM_BOT_USERNAME}`} 
								target="_blank" 
								rel="noopener noreferrer"
								class="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
							>
								bot Telegram kami
							</a> untuk mendapatkan Chat ID Anda.
						</p>
					</div>

					<button 
						type="submit"
						class="w-full bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:hover:scale-100 text-white font-semibold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 mt-2"
					>
						Lanjutkan ke Langkah 3
					</button>
				</form>
			{:else if data?.step === 3}
				<div>
					<h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Verifikasi OTP</h2>
					<p class="text-gray-500 dark:text-gray-400 text-sm">Langkah 3: Selesaikan Pendaftaran</p>
				</div>

				<form use:enhance={({ submitter }) => {
                    const button = submitter as HTMLButtonElement
					const originalText = button.textContent;
                    button.disabled = true;
                    button.textContent = 'Memproses...';
                    return async({ update, result }) => {
						if (result.type === "failure" && result.status === 401)
                        	await update({ reset: true, invalidateAll: true});
						await update()
                        button.disabled = false;
                        button.textContent = originalText;
                    }
                }} action="?/step3" method="post" class="space-y-4">
					<div>
						<label for="otp" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Kode Verifikasi OTP</label>
						<input 
							type="text" 
							id="otp"
							name="otp" 
							placeholder="Masukkan 6 digit kode OTP" 
							required 
							class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-center text-lg tracking-widest"
						/>
					</div>

					<button 
						type="submit"
						class="w-full bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:hover:scale-100 text-white font-semibold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 mt-2"
					>
						Selesaikan Pendaftaran
					</button>
				</form>
			{/if}

			<!-- Error Message -->
			{#if form?.error}
				<div class="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
					<p class="text-sm text-red-700 dark:text-red-400 flex items-center gap-2">
						<span class="text-lg">⚠️</span>
						{form.error}
					</p>
				</div>
			{/if}

			<!-- Sign In Link -->
			<div class="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
				<p class="text-gray-600 dark:text-gray-400 text-sm">
					Sudah punya akun? 
					<a href="/signin" class="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
						Masuk di sini
					</a>
				</p>
			</div>
		</div>
	</div>
</div>