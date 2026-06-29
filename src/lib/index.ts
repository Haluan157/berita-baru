// place files you want to import through the `$lib` alias in this folder.
export function generateSecureOTP() {
    const buffer = new Uint32Array(6);
    crypto.getRandomValues(buffer);
    let otp = '';
    for (let i = 0; i < 6; i++) {
        otp += buffer[i] % 10;
    }
    return otp;
}

export function generateSessionIdBase64(byteLength = 24) {
    const buffer = new Uint8Array(byteLength);
    crypto.getRandomValues(buffer);
    
    // Mengubah buffer menjadi string karakter dasar
    const binaryString = String.fromCharCode(...buffer);
    
    // Mengubah ke Base64 standar
    const base64 = btoa(binaryString);
    
    // Mengubah Base64 menjadi URL-safe (menghapus +, /, dan =)
    return base64
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}