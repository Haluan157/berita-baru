import type { Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { JWT_SECRET_KEY } from '$env/static/private';
import { SignJWT, jwtVerify } from 'jose';
import { db } from '$lib/server/db_init';
import { users } from '$lib/server/db_scheme/db';
import bcrypt from 'bcrypt';

const jwtEnc = new TextEncoder().encode(JWT_SECRET_KEY);

export const actions = {
  default: async ({ request, cookies }) => {
    const formData = await request.formData();
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    if (!username || !password) {
      return fail(400, { error: "Username dan password diperlukan" });
    }
    
    const encryptedPassword = await bcrypt.hash(password, 10);
    // Check if user already exists
    try {
      await db.insert(users).values({ username, password: encryptedPassword });
    } catch (error) {
      return fail(400, { error: "Terjadi kesalahan saat membuat akun atau username sudah digunakan" });
    }

    const token = await new SignJWT({ username })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setIssuer('berita-bebas')
      .setAudience('berita-bebas-users')
      .setExpirationTime('7d')
      .sign(jwtEnc);

    cookies.set('temporary_token', token, {
      httpOnly: true,
      secure: true,
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/'
    });
    return { success: true };

  }
} satisfies Actions;