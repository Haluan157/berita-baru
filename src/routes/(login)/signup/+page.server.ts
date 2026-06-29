import type { Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { JWT_SECRET_KEY, ISSUER, ISAUDIENCE, MODE } from '$env/static/private';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcrypt';
import * as v from 'valibot';
import { bot } from '$lib/server/tele';
import { generateSecureOTP, generateSessionIdBase64 } from '$lib';
import {
	rateLimiter,
	createSession,
	createSignUp,
	setOtp,
	checkOTPAndGetData,
	countSignup
} from '$lib/server/redis_util';
import { getChatID, getUser, insertNewUser } from '$lib/server/db_utils.js';

type PayloadSesionSignup = {
	session: string;
};

type SessionLogin = {
	sessionLogin: string;
};
// Fungsi untuk memeriksa apakah username sudah ada di database atau token signup sudah ada di Redis
const isNotExistingUsername = async (username: string) => {
	const dbExists = await getUser.execute({ username });
	if (dbExists.length > 0) {
		return false;
	}
	return true;
};

const signJWTLocal = (
	payload: PayloadSesionSignup | SessionLogin,
	expire: string | number | Date
) =>
	new SignJWT(payload)
		.setProtectedHeader({ alg: 'HS256' })
		.setIssuedAt()
		.setIssuer(ISSUER)
		.setAudience(ISAUDIENCE)
		.setExpirationTime(expire)
		.sign(jwtEnc);

// Skema validasi untuk form signup menggunakan Valibot
const signupSchema = v.pipeAsync(
	v.objectAsync({
		name: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(3, 'Nama harus memiliki setidaknya 3 karakter'),
			v.maxLength(50, 'Nama tidak boleh lebih dari 50 karakter')
		),
		password: v.pipe(
			v.string(),
			v.minLength(8, 'Password harus memiliki setidaknya 8 karakter'),
			v.maxLength(20, 'Password tidak boleh lebih dari 20 karakter'),
			v.regex(/[A-Z]/, 'Password harus mengandung setidaknya satu huruf kapital'),
			v.regex(/[a-z]/, 'Password harus mengandung setidaknya satu huruf kecil'),
			v.regex(/[0-9]/, 'Password harus mengandung setidaknya satu angka'),
			v.regex(
				/[!@#$%^&*(),.?":{}|<>]/,
				'Password harus mengandung setidaknya satu karakter spesial'
			)
		),
		passwordConfirm: v.string(),
		username: v.pipeAsync(
			v.string(),
			v.trim(),
			v.minLength(3, 'Username harus memiliki setidaknya 3 karakter'),
			v.maxLength(20, 'Username tidak boleh lebih dari 20 karakter'),
			v.regex(/^[a-zA-Z0-9_]+$/, 'Username hanya boleh mengandung huruf, angka, dan underscore'),
			v.checkAsync(isNotExistingUsername, 'Username sudah digunakan')
		)
	}),
	v.forward(
		v.check(
			(input) => input.password === input.passwordConfirm,
			'Password dan konfirmasi password tidak cocok'
		),
		['passwordConfirm']
	)
);

const chatIdSchema = v.pipe(
	v.string(),
	v.trim(),
	v.toNumber('Chat ID harus berupa angka'),
	v.check((val) => val > 0, 'Chat ID harus berupa angka positif')
);

const jwtEnc = new TextEncoder().encode(JWT_SECRET_KEY);

export const load = async ({ cookies }) => {
	const token = cookies.get('signup_token');

	// Jika tidak ada token, langsung return tanpa melakukan apa-apa
	if (!token) {
		return { step: 1 };
	}

	try {
		// Verifikasi token JWT
		const { payload } = await jwtVerify<PayloadSesionSignup>(token, jwtEnc, {
			issuer: ISSUER,
			audience: ISAUDIENCE
		});

		// Cek apakah username sudah ada di database atau token signup sudah ada di Redis
		if (payload) {
			const s = await countSignup(`signup_token:${payload.session}`);
			if (!s) {
				throw Error();
			}
			return {
				step: s
			};
		}
	} catch (error) {
		// Jika token tidak valid atau terjadi kesalahan lainnya, hapus cookie dan return tanpa melakukan apa-apa
		cookies.delete('signup_token', { path: '/' });
		return {
			step: 1
		};
	}
	return {
		step: 1
	};
};

export const actions = {
	step1: async ({ request, cookies, getClientAddress }) => {
		try {
			if (!(await rateLimiter(`signup_attempts:${getClientAddress()}`, '10', '60'))) {
				return fail(429, {
					error: 'Terlalu banyak percobaan signup. Silakan coba lagi dalam 1 menit.'
				});
			}
		} catch (err) {
			return fail(500, { error: 'Server sedang dalam gangguan, mohon bersabar.' });
		}

		// Ambil data dari form
		const formData = await request.formData();
		const username = formData.get('username') as string;
		const name = formData.get('name') as string;
		const password = formData.get('password') as string;
		const passwordConfirm = formData.get('passwordConfirm') as string;

		// Validasi input
		const validationResult = await v.safeParseAsync(
			signupSchema,
			{ name, username, password, passwordConfirm },
			{ abortEarly: true }
		);

		if (!validationResult.success) {
			return fail(422, { error: validationResult.issues[0].message });
		}

		const uuidSession = generateSessionIdBase64();

		const hashedPassword = await bcrypt.hash(validationResult.output.password, 10);
		// Membuat sign JWT dengan payload yang berisi username, name, dan password
		const tokenAndRedis = await Promise.allSettled([
			signJWTLocal({ session: uuidSession }, '15m'),
			createSignUp(
				`signup_token:${uuidSession}`,
				`signup_username:${validationResult.output.username}`,
				validationResult.output.username,
				validationResult.output.name,
				hashedPassword
			)
		]);

		if (tokenAndRedis[1].status === 'rejected') {
			return fail(500, { error: 'Server sedang dalam gangguan, mohon bersabar.' });
		}

		if (!tokenAndRedis[1].value) {
			return fail(422, { error: 'Username sudah digunakan. Silakan pilih username lain.' });
		}

		cookies.set('signup_token', (tokenAndRedis[0] as PromiseFulfilledResult<string>).value, {
			httpOnly: true,
			secure: MODE === 'production',
			sameSite: 'strict',
			maxAge: 15 * 60, // 15 menit
			path: '/'
		});
		return { success: true };
	},

	step2: async ({ cookies, request, getClientAddress }) => {
		try {
			if (!(await rateLimiter(`signup_attempts:${getClientAddress()}`, '10', '60'))) {
				return fail(429, {
					error: 'Terlalu banyak percobaan signup. Silakan coba lagi dalam 1 menit.'
				});
			}
		} catch (err) {
			return fail(500, { error: 'Server sedang dalam gangguan, mohon bersabar.' });
		}

		const form = await request.formData();
		const chatId = form.get('chatId');

		const validationResult = v.safeParse(chatIdSchema, chatId);

		if (!validationResult.success) {
			return fail(422, { error: validationResult.issues[0].message });
		}

		try {
			await bot.api.getChat(validationResult.output);
		} catch (error) {
			return fail(422, {
				error:
					'Chat ID tidak valid atau sudah digunakan. Pastikan Anda sudah /start percakapan dengan bot kami di Telegram dan masukkan Chat ID yang benar.'
			});
		}

		const checkDbChatId = await getChatID.execute({ chatId: validationResult.output.toString() });

		if (checkDbChatId.length > 0) {
			return fail(422, {
				error:
					'Chat ID tidak valid atau sudah digunakan. Pastikan Anda sudah /start percakapan dengan bot kami di Telegram dan masukkan Chat ID yang benar.'
			});
		}

		const token = cookies.get('signup_token');

		if (!token) {
			return fail(401, { error: 'Token tidak ditemukan. Silakan mulai proses signup dari awal.' });
		}

		try {
			const { payload } = await jwtVerify<PayloadSesionSignup>(token, jwtEnc, {
				issuer: ISSUER,
				audience: ISAUDIENCE
			});

			if (payload) {
				const token2 = await signJWTLocal({ session: payload.session }, '15m');

				const otp = generateSecureOTP();

				cookies.set('signup_token', token2, {
					httpOnly: true,
					secure: MODE === 'production',
					sameSite: 'strict',
					maxAge: 15 * 60, // 15 menit
					path: '/'
				});

				const checkIsSuccess = await setOtp(
					`signup_token:${payload.session as string}`,
					`signup_otp:${validationResult.output}`,
					otp,
					validationResult.output.toString()
				);
				if (!checkIsSuccess) {
					throw new Error();
				} else if (checkIsSuccess === -1) {
					return fail(422, {
						error:
							'Chat ID tidak valid atau sudah digunakan. Pastikan Anda sudah /start percakapan dengan bot kami di Telegram dan masukkan Chat ID yang benar.'
					});
				}
				await bot.api.sendMessage(
					validationResult.output,
					`Kode OTP untuk menyelesaikan proses signup Anda adalah: ${otp}. Kode ini berlaku selama 3 menit. Jangan bagikan kode ini kepada siapa pun!`
				);

				return { success: true };
			}
		} catch (error) {
			cookies.delete('signup_token', { path: '/' }); // Hapus token dari cookie jika terjadi kesalahan
			return fail(401, { error: 'Token tidak valid. Silakan mulai proses signup dari awal.' });
		}
	},
	step3: async ({ cookies, request, getClientAddress }) => {
		try {
			if (!(await rateLimiter(`signup_attempts:${getClientAddress()}`, '10', '60'))) {
				return fail(429, {
					error: 'Terlalu banyak percobaan signup. Silakan coba lagi dalam 1 menit.'
				});
			}
		} catch (err) {
			return fail(500, { error: 'Server sedang dalam gangguan, mohon bersabar.' });
		}

		const form = await request.formData();
		const otp = form.get('otp') as string;

		const token = cookies.get('signup_token');

		if (!token) {
			return fail(401, {
				error: 'Token tidak ditemukan. Silakan mulai proses signup dari awal.',
				reload: true
			});
		}

		try {
			const { payload } = await jwtVerify<PayloadSesionSignup>(token, jwtEnc, {
				issuer: ISSUER,
				audience: ISAUDIENCE
			});

			if (payload) {
				const getUserData = await checkOTPAndGetData(`signup_token:${payload.session}`, otp);

				if (!getUserData) throw new Error();
				else if (getUserData === -1)
					return fail(422, { error: 'Kode OTP salah, silakan cek ulang' });
				// Simpan pengguna baru ke database
				const newUser = await insertNewUser.execute(getUserData);
				const uuidSession = generateSessionIdBase64();
				// Hapus token dan OTP dari Redis setelah berhasil membuat akun
				const prom = await signJWTLocal({ sessionLogin: uuidSession }, '2h');
				// Hapus cookie token setelah berhasil membuat akun
				cookies.delete('signup_token', { path: '/' });
				cookies.set('login_token', prom, {
					httpOnly: true,
					secure: MODE === 'production',
					sameSite: 'strict',
					maxAge: 2 * 60 * 60, // 2 jam
					path: '/'
				});
				await createSession(
					`user_uuid:${uuidSession}`,
					`user_token:${newUser[0].uuid}`,
					newUser[0].name,
					newUser[0].username,
					newUser[0].role,
					newUser[0].uuid
				); // Simpan data pengguna di Redis dengan masa berlaku 2 jam
			}
		} catch (error) {
			cookies.delete('signup_token', { path: '/' }); // Hapus token dari cookie jika terjadi kesalahan
			return fail(401, { error: 'Token tidak valid. Silakan mulai proses signup dari awal.' });
		}
		redirect(303, '/');
	}
} satisfies Actions;
